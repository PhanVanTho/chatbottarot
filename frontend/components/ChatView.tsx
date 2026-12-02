import React, { useState, useRef, useEffect, Suspense } from 'react';
import { User, ChatMessage, TarotRequest, View, TarotCard, PaymentPackage, PaymentInvoice } from '../types';
import { PolicyTabId } from '../utils/legalContent';
import { api, API_ROOT } from '../api';
import { isCosmosUiEnabled } from '../utils/env';
import { validateQuestionInput } from '../utils/questionGuard';
import AuthModal from './AuthModal';
import PaymentInvoiceModal from './payment/PaymentInvoiceModal';
import toast from 'react-hot-toast';
import { useLanguage } from '../contexts/LanguageContext';
import ThemeLanguageControls from './ThemeLanguageControls';

import TarotReadingForm from './chat/TarotReadingForm';
import TarotInterpretationResult from './chat/TarotInterpretationResult';
import Mystic3DLoadingState from './chat/Mystic3DLoadingState';
import ErrorBoundary from './ErrorBoundary';
import Footer from './Footer';
import { PlusCircle, Sparkles, History as HistoryIcon, User as UserIcon, BookOpen, Layers, Sun, Volume2, VolumeX, Menu, Home, QrCode, X, KeyRound, Coins, ArrowRight } from 'lucide-react';
import { soundManager } from '../utils/soundManager';

const CosmosReading = React.lazy(() => import('./cosmos/CosmosReading'));

interface CurrentReadingState {
  id: string;
  seekerQuestion: string;
  answer: string;
  cards: string[];
  field: string;
  context: string;
  timestamp: string;
  tokensCharged?: number;
}

interface ChatViewProps {
  user: User | null;
  onAuthRequired: () => void;
  onBalanceUpdate: (balance: number) => void;
  siteConfig?: { logo_url: string; site_title: string };
  onNavigateToHistory?: () => void;
  history?: ChatMessage[];
  setHistory?: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onOpenPolicy?: (slugOrTab?: any) => void;
  onNavigateView?: (view: View) => void;
  onActiveCardChange?: (card: TarotCard | null) => void;
  onOpenDrawer?: () => void;
}

const ChatView: React.FC<ChatViewProps> = ({
  user,
  onBalanceUpdate,
  siteConfig,
  onNavigateToHistory,
  onOpenPolicy,
  onNavigateView,
  onActiveCardChange,
  onOpenDrawer,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [tarotDeck, setTarotDeck] = useState<any[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { language, t } = useLanguage();

  // Single current active reading (persisted in sessionStorage across refresh)
  const [currentReading, setCurrentReading] = useState<CurrentReadingState | null>(() => {
    try {
      const saved = sessionStorage.getItem('tarot_current_reading');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [currentReadingCards, setCurrentReadingCards] = useState<string[]>([]);
  const [isSoundActive, setIsSoundActive] = useState<boolean>(!soundManager.getMuted());
  const [exhaustedModalData, setExhaustedModalData] = useState<{
    detail: string;
    free_readings_limit: number;
    current_balance: number;
    pricing_options: PaymentPackage[];
    bank_transfer_info?: {
      method?: string;
      sepay_enabled?: boolean;
      bank_brand?: string;
      account_number?: string;
      account_holder?: string;
    };
  } | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<PaymentInvoice | null>(null);
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);
  const [paymentStatusMsg, setPaymentStatusMsg] = useState('');
  const cosmosUiActive = isCosmosUiEnabled();
  const isEn = language === 'en';

  // Sync currentReading to sessionStorage
  useEffect(() => {
    if (currentReading) {
      sessionStorage.setItem('tarot_current_reading', JSON.stringify(currentReading));
    } else {
      sessionStorage.removeItem('tarot_current_reading');
    }
  }, [currentReading]);

  // Load Tarot Deck metadata
  useEffect(() => {
    const fetchDeck = async () => {
      try {
        const res = await api.getTarotDeck();
        if (res.cards) setTarotDeck(res.cards);
      } catch (err) {
        console.error('Failed to fetch deck', err);
      }
    };
    fetchDeck();
  }, []);

  // Event listener for starting new reading from child components
  useEffect(() => {
    const handleNewReading = () => {
      setCurrentReading(null);
      onActiveCardChange?.(null);
    };
    window.addEventListener('tarot:new-reading', handleNewReading);
    return () => window.removeEventListener('tarot:new-reading', handleNewReading);
  }, [onActiveCardChange]);

  // Poll invoice status when user pays inline from the 4th-use bank transfer prompt
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (selectedInvoice) {
      interval = setInterval(async () => {
        try {
          const res = await api.getPaymentStatus(selectedInvoice.payment_id);
          if (res.status === 'completed') {
            handleInlinePaymentSuccess(res.tokens);
            clearInterval(interval);
          }
        } catch (err) {
          console.error('Inline payment polling error', err);
        }
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedInvoice]);

  const handleInlinePaymentSuccess = async (tokens: number) => {
    const msg = t('payment.success_toast').replace('{tokens}', String(tokens));
    toast.success(msg, { duration: 5000 });
    setPaymentStatusMsg(msg);
    try {
      sessionStorage.removeItem('tarot_free_trial_exhausted');
      sessionStorage.removeItem('tarot_exhausted_payload');
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent('tarot:payment-completed'));
    try {
      const updatedUser = await api.checkAuth();
      onBalanceUpdate(updatedUser.token_balance);
    } catch (err) {
      console.error('Failed to refresh balance after top-up', err);
    }
    setTimeout(() => {
      setSelectedInvoice(null);
      setExhaustedModalData(null);
      setPaymentStatusMsg('');
    }, 2500);
  };

  const handleSelectTransferOption = async (packageId: number) => {
    setIsCreatingInvoice(true);
    try {
      const invoice = await api.createInvoice(packageId);
      setSelectedInvoice(invoice);
    } catch (err: any) {
      toast.error(err?.message || t('payment.pending_notice'));
    } finally {
      setIsCreatingInvoice(false);
    }
  };

  // Handle Tarot Form Submission
  const handleTarotSubmit = async (
    cards: string[],
    field: string,
    context: string,
    customKeyType?: 'gemini' | 'openai' | 'deepseek',
    customApiKey?: string,
    formLanguage?: 'vi' | 'en'
  ) => {
    if (isLoading) return;

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const readingLang = formLanguage || language || 'vi';
    const validation = validateQuestionInput(context, readingLang);
    if (!validation.valid) {
      toast.error(validation.message || 'Câu hỏi không hợp lệ.');
      return;
    }

    setCurrentReadingCards(cards);

    const domainEnMap: Record<string, string> = {
      'Tình cảm': 'Love & Relationships',
      'Sự nghiệp': 'Career & Purpose',
      'Tài chính': 'Finance & Wealth',
      'Học tập': 'Studies & Growth',
      'Tâm lý': 'Mind & Healing',
    };
    const effectiveField = readingLang === 'en' ? domainEnMap[field] || field : field;

    const isByok = Boolean(customApiKey);
    const seekerQuestion =
      readingLang === 'en'
        ? `Cards: ${cards.join(', ')} | Domain: ${effectiveField} | Context: ${context}${isByok ? ' (🔑 Personal Key)' : ''}`
        : `Lá bài: ${cards.join(', ')} | Lĩnh vực: ${field} | Bối cảnh: ${context}${isByok ? ' (🔑 Key cá nhân)' : ''}`;

    setIsLoading(true);

    try {
      const response = await api.chat(
        cards,
        effectiveField,
        context,
        customKeyType,
        customApiKey,
        readingLang
      );

      const newReading: CurrentReadingState = {
        id: Date.now().toString(),
        seekerQuestion,
        answer: response.answer,
        cards,
        field: effectiveField,
        context,
        timestamp: new Date().toISOString(),
        tokensCharged: response.tokens_charged,
      };

      setCurrentReading(newReading);
      soundManager.playMysticSuccess();
      onBalanceUpdate(response.user_token_balance);
      setCurrentReadingCards([]);

      if (response.is_byok) {
        toast.success(t('readingSuccessByok'));
      }

      // Scroll to top of reading
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
      }
    } catch (error: any) {
      setCurrentReadingCards([]);
      const isTrialExhaustedError =
        error?.status === 402 ||
        error?.code === 'FREE_TRIAL_EXHAUSTED' ||
        error?.requires_bank_transfer === true;

      if (isTrialExhaustedError) {
        let pricingOptions: PaymentPackage[] = Array.isArray(error?.pricing_options)
          ? error.pricing_options
          : [];
        if (pricingOptions.length === 0) {
          try {
            const pkgRes = await api.getPackages();
            pricingOptions = pkgRes.packages || [];
          } catch {
            pricingOptions = [
              { id: 1, name: isEn ? 'Starter Tier' : 'Mức cơ bản', tokens: 10, amount_vnd: 15000 },
              { id: 2, name: isEn ? 'Standard Tier' : 'Mức khởi đầu', tokens: 50, amount_vnd: 50000 },
              { id: 3, name: isEn ? 'Popular Tier' : 'Mức phổ biến', tokens: 150, amount_vnd: 100000 },
            ];
          }
        }

        const payload = {
          detail:
            error?.detail ||
            error?.message ||
            t('payment.trial_exhausted_banner'),
          free_readings_limit: Number(error?.free_readings_limit || 3),
          current_balance:
            typeof error?.current_balance === 'number'
              ? error.current_balance
              : Number(user?.token_balance ?? 0),
          pricing_options: pricingOptions,
          bank_transfer_info: error?.bank_transfer_info,
        };

        try {
          sessionStorage.setItem('tarot_free_trial_exhausted', '1');
          sessionStorage.setItem('tarot_exhausted_payload', JSON.stringify(payload));
        } catch {
          // ignore
        }
        window.dispatchEvent(new CustomEvent('tarot:trial-exhausted', { detail: payload }));
        if (typeof payload.current_balance === 'number') {
          onBalanceUpdate(payload.current_balance);
        }
        setExhaustedModalData(payload);
      } else {
        toast.error(error?.message || (isEn ? 'Unable to submit reading' : 'Không thể gửi câu hỏi'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartNewReading = () => {
    try {
      sessionStorage.removeItem('tarot_current_reading');
      sessionStorage.removeItem('cosmos_draft_state');
    } catch {
      // ignore
    }
    setCurrentReading(null);
    setCurrentReadingCards([]);
    onActiveCardChange?.(null);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  };

  const rawBrandTitle = siteConfig?.site_title || '';
  const fullBrandTitle =
    rawBrandTitle && !/tarot\s*talk/i.test(rawBrandTitle)
      ? rawBrandTitle
      : t('siteTitle') || 'Chatbot Tarot';
  const brandTitleMatch = fullBrandTitle.match(/^(.+?)\s*([-–—]\s*.+)$/);
  const mainBrandTitle = brandTitleMatch ? brandTitleMatch[1] : fullBrandTitle;
  const subBrandTitle = brandTitleMatch ? ` ${brandTitleMatch[2]}` : '';

  const renderTopupModals = () => (
    <>
      {exhaustedModalData && !selectedInvoice && (
        <div className="fixed inset-0 z-[75] bg-[#1e1435]/65 dark:bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="trial-exhausted-title"
            className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl border border-[#e2d6bc] dark:border-[#d4af5a]/35 bg-[#fbf9f4] dark:bg-[#0e0c18] text-[#1e1435] dark:text-[#f2ede4] shadow-2xl p-5 sm:p-7 space-y-5"
          >
            <button
              type="button"
              onClick={() => setExhaustedModalData(null)}
              aria-label={isEn ? 'Close' : 'Đóng'}
              className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-xl text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2.5 pr-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/12 dark:bg-[#d4af5a]/15 border border-[#b45309]/30 dark:border-[#d4af5a]/40 text-[#b45309] dark:text-[#d4af5a] text-xs font-bold">
                <QrCode className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isEn
                    ? `${exhaustedModalData.free_readings_limit} Free Uses Completed`
                    : `Đã hết ${exhaustedModalData.free_readings_limit} lần trải bài miễn phí`}
                </span>
              </div>
              <h3 id="trial-exhausted-title" className="text-xl sm:text-2xl font-serif font-bold">
                {t('payment.transfer_guide_title')}
              </h3>
              <p className="text-xs sm:text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
                {exhaustedModalData.detail}
              </p>
            </div>

            <div className="rounded-2xl p-3.5 sm:p-4 bg-[#f8f6f0] dark:bg-white/[0.04] border border-[#e2d6bc] dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a] shrink-0" />
                <span className="text-[#5e5374] dark:text-[#b4adc2]">
                  {t('payment.current_balance')}:
                </span>
                <strong className="text-[#b45309] dark:text-[#d4af5a] tabular-nums">
                  {Number(exhaustedModalData.current_balance ?? 0).toFixed(2)} Tokens
                </strong>
              </div>
              {exhaustedModalData.bank_transfer_info?.account_number && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#5e5374] dark:text-[#b4adc2]">
                  <span>
                    {exhaustedModalData.bank_transfer_info.bank_brand}:{' '}
                    <strong className="font-mono text-[#1e1435] dark:text-[#f2ede4]">
                      {exhaustedModalData.bank_transfer_info.account_number}
                    </strong>
                  </span>
                  {exhaustedModalData.bank_transfer_info.account_holder && (
                    <span className="uppercase font-semibold text-[#1e1435] dark:text-[#f2ede4]">
                      {exhaustedModalData.bank_transfer_info.account_holder}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
                {t('payment.choose_amount_label')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {exhaustedModalData.pricing_options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isCreatingInvoice}
                    onClick={() => handleSelectTransferOption(opt.id)}
                    className="min-h-[76px] p-4 rounded-2xl border border-[#e2d6bc] dark:border-[#d4af5a]/30 bg-white/80 dark:bg-white/[0.04] hover:border-[#b45309] dark:hover:border-[#d4af5a] hover:bg-[#b45309]/[0.05] dark:hover:bg-[#d4af5a]/10 text-left flex items-center justify-between gap-3 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#5e5374] dark:text-[#b4adc2] truncate">
                        {opt.name}
                      </p>
                      <p className="text-lg font-bold text-[#b45309] dark:text-[#d4af5a] tabular-nums">
                        +{opt.tokens} Tokens
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] text-xs font-bold tabular-nums">
                        {Number(opt.amount_vnd || 0).toLocaleString(isEn ? 'en-US' : 'vi-VN')}đ
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#e2d6bc] dark:border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setExhaustedModalData(null);
                  toast(
                    isEn
                      ? 'Open Energy Source in the spread dock to enter your Gemini or OpenAI Key.'
                      : 'Chọn mục Nguồn năng lượng ngay trong khung trải bài để nhập Gemini / OpenAI Key cá nhân.'
                  );
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <KeyRound className="w-4 h-4 text-[#b45309] dark:text-[#d4af5a] shrink-0" />
                <span>{isEn ? 'Use Personal Key (BYOK)' : 'Dùng Key Cá Nhân (BYOK)'}</span>
              </button>

              {onNavigateView && (
                <button
                  type="button"
                  onClick={() => {
                    setExhaustedModalData(null);
                    onNavigateView('payment');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#b45309]/35 dark:border-[#d4af5a]/35 bg-[#b45309]/10 dark:bg-[#d4af5a]/10 hover:bg-[#b45309]/20 dark:hover:bg-[#d4af5a]/20 text-[#b45309] dark:text-[#d4af5a] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>{isEn ? 'Open Full Transfer Page' : 'Mở Trang Chuyển Khoản Đầy Đủ'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedInvoice && (
        <PaymentInvoiceModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onSuccess={handleInlinePaymentSuccess}
          statusMsg={paymentStatusMsg}
        />
      )}
    </>
  );

  const isFullViewportCosmos = cosmosUiActive && !currentReading && !isLoading;

  if (isFullViewportCosmos) {
    return (
      <div className="flex-1 w-full h-full min-w-0 bg-transparent text-[#1e1435] dark:text-white relative overflow-hidden">
        <ErrorBoundary
          fallbackTitle={
            language === 'en' ? 'Cosmic Alignment Notice' : 'Thông Báo Tái Cân Bằng Tụ Bài'
          }
        >
          <Suspense
            fallback={
              <div className="flex items-center justify-center h-[100dvh] text-sm text-amber-600 dark:text-[#d4af5a]">
                {language === 'en' ? 'Preparing 3D Cosmos Stage...' : 'Đang khai mở Vòm Cầu 3D...'}
              </div>
            }
          >
            <CosmosReading
              user={user}
              siteConfig={siteConfig}
              onSubmit={handleTarotSubmit}
              isLoading={isLoading}
              isLoggedIn={!!user}
              onAuthRequired={() => setShowAuthModal(true)}
              onActiveCardChange={onActiveCardChange}
              onOpenDrawer={onOpenDrawer}
              onNavigateHome={() => onNavigateView?.('landing')}
              onNavigatePayment={() => onNavigateView?.('payment')}
            />
          </Suspense>
        </ErrorBoundary>

        {renderTopupModals()}

        {showAuthModal && (
          <AuthModal
            onClose={() => setShowAuthModal(false)}
            onOpenPolicy={onOpenPolicy}
            onSuccess={(_userData, token) => {
              setShowAuthModal(false);
              localStorage.setItem('access_token', token);
              window.location.reload();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full min-w-0 bg-transparent text-[#1e1435] dark:text-white transition-colors duration-300">
      {/* ── TOP HEADER (Single-row mobile safe + Drawer trigger) ──── */}
      <header className="min-h-14 md:min-h-16 pt-[max(env(safe-area-inset-top),0.5rem)] pb-2 md:py-3 border-b border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#0d0d16]/70 backdrop-blur-md flex items-center justify-between gap-2 px-3 sm:px-4 md:px-8 sticky top-0 z-20 shrink-0 transition-colors duration-300">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onOpenDrawer && (
            <button
              type="button"
              onClick={onOpenDrawer}
              aria-label={language === 'en' ? 'Open navigation menu' : 'Mở menu'}
              className="min-w-[44px] min-h-[44px] -ml-1 rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:border-amber-500/40 flex items-center justify-center text-gray-700 dark:text-gray-200 cursor-pointer shrink-0 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          {onNavigateView && (
            <button
              type="button"
              onClick={() => onNavigateView('landing')}
              aria-label={language === 'en' ? 'Back to Home' : 'Trang Chủ'}
              title={language === 'en' ? 'Home' : 'Trang Chủ'}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:border-amber-500/50 text-[#1e1435] dark:text-[#d4af5a] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              <Home className="w-4 h-4" />
            </button>
          )}
          <h2 className="text-base sm:text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-500 bg-clip-text text-transparent whitespace-nowrap truncate">
            <span>{mainBrandTitle}</span>
            {subBrandTitle && <span className="hidden sm:inline">{subBrandTitle}</span>}
          </h2>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* New Reading Button */}
            {currentReading && (
              <button
                type="button"
                onClick={handleStartNewReading}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 text-[10px] md:text-xs font-bold uppercase text-purple-600 dark:text-purple-400 hover:text-white hover:bg-purple-600 rounded-lg transition-all border border-purple-500/30 shadow-sm active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('newReading')}</span>
              </button>
            )}

            {/* Quick View History Button (Desktop/Tablet only; mobile uses Bottom Nav) */}
            {onNavigateToHistory && (
              <button
                type="button"
                onClick={onNavigateToHistory}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg transition-all border border-black/10 dark:border-white/10 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
                title={t('chat.view_history_btn')}
              >
                <HistoryIcon className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                <span>{t('chat.view_history_btn')}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Daily Oracle Shortcut */}
          {onNavigateView && (
            <button
              type="button"
              onClick={() => onNavigateView('daily')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-[10px] md:text-xs font-bold text-amber-600 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg transition-all border border-amber-500/30 cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              title={language === 'en' ? 'Daily Oracle' : 'Rút quẻ may mắn ngày mới'}
            >
              <Sun className="w-3.5 h-3.5 text-amber-400 animate-spin-slow shrink-0" />
              <span>{language === 'en' ? 'Daily Oracle' : 'Quẻ Ngày Mới'}</span>
            </button>
          )}

          {/* Sound 432Hz Ambient Toggle */}
          <button
            type="button"
            onClick={() => {
              const isNowPlaying = soundManager.toggleMute();
              setIsSoundActive(isNowPlaying);
              if (isNowPlaying) {
                toast.success(language === 'en' ? 'Cosmic 432Hz audio enabled' : 'Đã bật âm thanh vũ trụ 432Hz');
              } else {
                toast(language === 'en' ? 'Audio muted' : 'Đã tắt âm thanh');
              }
            }}
            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:text-purple-600 dark:hover:text-purple-300 rounded-lg border border-black/10 dark:border-white/10 transition-all cursor-pointer shrink-0"
            title={language === 'en' ? 'Toggle 432Hz Cosmic Sound' : 'Bật/Tắt âm thanh thiền định 432Hz'}
            aria-label={language === 'en' ? 'Toggle 432Hz Cosmic Sound' : 'Bật/Tắt âm thanh 432Hz'}
          >
            {isSoundActive ? <Volume2 className="w-4 h-4 text-amber-400 animate-pulse shrink-0" /> : <VolumeX className="w-4 h-4 text-stone-400 shrink-0" />}
          </button>

          {/* Theme & Language Controls in Header */}
          <ThemeLanguageControls />

          {/* User Token Balance */}
          {user && (
            <button
              type="button"
              onClick={() => onNavigateView?.('payment')}
              title={isEn ? 'View balance & transfer top-up' : 'Xem số dư & nạp chuyển khoản'}
              className="flex items-center gap-1.5 sm:gap-2 bg-purple-100 dark:bg-purple-900/30 hover:border-amber-500/60 px-2.5 sm:px-3 py-1.5 rounded-full border border-purple-400/40 dark:border-purple-500/30 shadow-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.8)] shrink-0"></div>
              <span className="text-xs md:text-sm font-bold text-purple-900 dark:text-purple-200 whitespace-nowrap tabular-nums">
                {(user.token_balance ?? 0).toFixed(2)}
                <span className="hidden sm:inline"> {t('tokens')}</span>
              </span>
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN CONTENT SCROLL AREA ─────────────────────────── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overscroll-y-contain scroll-smooth flex flex-col justify-between"
      >
        <div className={cosmosUiActive && !currentReading && !isLoading ? 'p-2 sm:p-4 md:p-6 flex-1' : 'p-4 md:p-8 space-y-8 flex-1'}>
          {/* STATE 1: Shuffling Form / Cosmos 3D Stage (When no active reading) */}
          {!currentReading && !isLoading && (
            <div className={cosmosUiActive ? 'py-1 sm:py-3' : 'py-6 md:py-10'}>
              <ErrorBoundary
                fallbackTitle={
                  language === 'en' ? 'Cosmic Alignment Notice' : 'Thông Báo Tái Cân Bằng Tụ Bài'
                }
              >
                {cosmosUiActive ? (
                  <Suspense
                    fallback={
                      <div className="py-24 text-center text-sm text-purple-600 dark:text-purple-300">
                        {language === 'en' ? 'Preparing 3D Cosmos Stage...' : 'Đang khai mở Vòm Cầu 3D...'}
                      </div>
                    }
                  >
                    <CosmosReading
                      onSubmit={handleTarotSubmit}
                      isLoading={isLoading}
                      isLoggedIn={!!user}
                      onAuthRequired={() => setShowAuthModal(true)}
                      onActiveCardChange={onActiveCardChange}
                    />
                  </Suspense>
                ) : (
                  <TarotReadingForm
                    onSubmit={handleTarotSubmit}
                    isLoading={isLoading}
                    isLoggedIn={!!user}
                    onAuthRequired={() => setShowAuthModal(true)}
                    onActiveCardChange={onActiveCardChange}
                  />
                )}
              </ErrorBoundary>
            </div>
          )}

          {/* STATE 2: Celestial 3D Loading Experience */}
          {isLoading && (
            <div className="py-6 md:py-10 animate-in fade-in duration-700">
              <Mystic3DLoadingState
                cardNames={currentReadingCards}
                language={language}
              />
            </div>
          )}

          {/* STATE 3: Single Active Reading Result */}
          {currentReading && !isLoading && (
            <div className="max-w-6xl xl:max-w-7xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-700">
              {/* Seeker Question / Context Card */}
              <div className="flex flex-col items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-700">
                <div className="flex items-center gap-3 px-6 py-2.5 rounded-full bg-purple-100/70 border border-purple-200/80 dark:bg-white/5 dark:border-white/10 backdrop-blur-md shadow-sm">
                  <UserIcon className="w-4 h-4 text-purple-700 dark:text-purple-400" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-900 dark:text-purple-300">
                    {t('chat.seeker_inquiry')}
                  </span>
                  <div className="w-1 h-1 rounded-full bg-purple-400/40 dark:bg-white/20"></div>
                  <span className="text-[10px] font-medium text-purple-800/60 dark:text-white/40">
                    {new Date(currentReading.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="max-w-2xl text-center px-4">
                  <p className="text-base md:text-lg font-medium text-purple-950 dark:text-purple-200 italic leading-relaxed">
                    "{currentReading.seekerQuestion}"
                  </p>
                </div>
              </div>

              {/* Destiny Showcase Result */}
              <TarotInterpretationResult
                content={currentReading.answer}
                tarotDeck={tarotDeck}
                onNewReading={handleStartNewReading}
                seekerQuestion={currentReading.seekerQuestion}
                onBalanceUpdate={onBalanceUpdate}
                userTokenBalance={user?.token_balance ?? 0}
                userName={user?.full_name || user?.username}
              />
            </div>
          )}
        </div>

        {/* ── 4-COLUMN LUXURY FOOTER AT BOTTOM OF SCROLL STREAM ── */}
        <Footer
          onNavigatePolicy={(slug) => onOpenPolicy?.(slug)}
          onNavigateView={onNavigateView}
        />
      </div>

      {/* ── FOOTER ACTIONS (Only visible when a reading is active) ── */}
      {currentReading && !isLoading && (
        <div className="px-3 py-3 sm:p-5 pb-[max(env(safe-area-inset-bottom),0.75rem)] border-t border-amber-200/60 bg-white/95 shadow-[0_-4px_25px_rgba(0,0,0,0.06)] backdrop-blur-md dark:border-purple-900/40 dark:bg-[#0c0b14]/95 dark:shadow-[0_-4px_25px_rgba(0,0,0,0.6)] flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 transition-colors duration-300 shrink-0">
          <button
            type="button"
            onClick={handleStartNewReading}
            className="group relative min-h-[44px] flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-2xl shadow-lg shadow-purple-500/25 transition-all active:scale-95 hover:-translate-y-0.5 overflow-hidden cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5 relative z-10 shrink-0" />
            <span className="relative z-10 text-xs sm:text-sm md:text-base uppercase tracking-wider font-bold whitespace-nowrap">
              {t('reading.start_new')}
            </span>
          </button>

          {onNavigateToHistory && (
            <button
              type="button"
              onClick={onNavigateToHistory}
              className="min-h-[44px] flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-amber-100/70 dark:bg-white/5 hover:bg-amber-200 dark:hover:bg-white/10 text-xs sm:text-sm font-bold text-[#2d1b4e] dark:text-gray-200 border border-amber-300/40 dark:border-white/10 shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <HistoryIcon className="w-4 h-4 text-purple-500 shrink-0" />
              <span>{t('chat.view_history_btn')}</span>
            </button>
          )}
        </div>
      )}

      {renderTopupModals()}

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onOpenPolicy={onOpenPolicy}
          onSuccess={(userData, token) => {
            setShowAuthModal(false);
            localStorage.setItem('access_token', token);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
};

export default ChatView;
