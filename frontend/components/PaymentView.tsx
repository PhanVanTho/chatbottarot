import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../api';
import toast from 'react-hot-toast';
import { PaymentPackage, PaymentInvoice } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Zap, ShieldCheck, AlertCircle, FileText, Coins, Sparkles, ArrowRight, QrCode } from 'lucide-react';

import PackageCard, { PackageBadgeType } from './payment/PackageCard';
import PaymentReportModal from './payment/PaymentReportModal';
import PaymentInvoiceModal from './payment/PaymentInvoiceModal';

interface PaymentViewProps {
  onBalanceUpdate: (balance: number) => void;
  currentBalance?: number;
  onOpenPolicy?: (slug: string) => void;
}

const PaymentView: React.FC<PaymentViewProps> = ({
  onBalanceUpdate,
  currentBalance = 0,
  onOpenPolicy,
}) => {
  const { t, language } = useLanguage();
  const isEn = language === 'en';
  const [packages, setPackages] = useState<PaymentPackage[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<PaymentInvoice | null>(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [packageSelectorHidden, setPackageSelectorHidden] = useState(true);
  const [freeReadingsLimit, setFreeReadingsLimit] = useState(3);
  const [trialExhaustedFlag, setTrialExhaustedFlag] = useState(() => {
    try {
      return sessionStorage.getItem('tarot_free_trial_exhausted') === '1';
    } catch {
      return false;
    }
  });
  const [exhaustedPayload, setExhaustedPayload] = useState<any>(() => {
    try {
      const raw = sessionStorage.getItem('tarot_exhausted_payload');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let mounted = true;
    const initView = async () => {
      try {
        const cfg = await api.getSiteConfig();
        if (!mounted) return;
        const hidden =
          typeof cfg?.package_selector_hidden_by_default === 'boolean'
            ? cfg.package_selector_hidden_by_default
            : true;
        setPackageSelectorHidden(hidden);
        if (typeof cfg?.free_readings_limit === 'number' && cfg.free_readings_limit > 0) {
          setFreeReadingsLimit(cfg.free_readings_limit);
        }
      } catch (err) {
        console.error(err);
      }

      try {
        const data = await api.getPackages();
        if (mounted) {
          setPackages(data.packages || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    initView();

    const onConfigUpdated = (ev: any) => {
      if (typeof ev?.detail?.package_selector_hidden_by_default === 'boolean') {
        setPackageSelectorHidden(ev.detail.package_selector_hidden_by_default);
      }
    };
    const onTrialExhausted = (ev: any) => {
      setTrialExhaustedFlag(true);
      if (ev?.detail) {
        setExhaustedPayload(ev.detail);
      }
    };
    const onPaymentCompleted = () => {
      setTrialExhaustedFlag(false);
      setExhaustedPayload(null);
    };

    window.addEventListener('tarot:site-config-updated', onConfigUpdated);
    window.addEventListener('tarot:trial-exhausted', onTrialExhausted);
    window.addEventListener('tarot:payment-completed', onPaymentCompleted);

    return () => {
      mounted = false;
      window.removeEventListener('tarot:site-config-updated', onConfigUpdated);
      window.removeEventListener('tarot:trial-exhausted', onTrialExhausted);
      window.removeEventListener('tarot:payment-completed', onPaymentCompleted);
    };
  }, []);

  // Poll for payment status
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (selectedInvoice) {
      interval = setInterval(async () => {
        try {
          const res = await api.getPaymentStatus(selectedInvoice.payment_id);
          if (res.status === 'completed') {
            handlePaymentSuccess(res.tokens);
            clearInterval(interval);
          }
        } catch (err) {
          console.error('Status check error', err);
        }
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedInvoice, onBalanceUpdate]);

  const handlePaymentSuccess = async (tokens: number) => {
    const msg = t('payment.success_toast').replace('{tokens}', String(tokens));
    toast.success(msg, { duration: 5000 });
    setStatusMsg(msg);
    try {
      sessionStorage.removeItem('tarot_free_trial_exhausted');
      sessionStorage.removeItem('tarot_exhausted_payload');
    } catch {
      // ignore
    }
    setTrialExhaustedFlag(false);
    setExhaustedPayload(null);
    window.dispatchEvent(new CustomEvent('tarot:payment-completed'));

    try {
      const updatedUser = await api.checkAuth();
      onBalanceUpdate(updatedUser.token_balance);
    } catch (authErr) {
      console.error('Failed to refresh user after payment', authErr);
    }

    setTimeout(() => {
      setSelectedInvoice(null);
      setStatusMsg('');
    }, 5000);
  };

  const handleCreateInvoice = async (packageId: number) => {
    setIsProcessing(true);
    try {
      const invoice = await api.createInvoice(packageId);
      setSelectedInvoice(invoice);
    } catch (err: any) {
      toast.error(err.message || t('payment.pending_notice'));
    } finally {
      setIsProcessing(false);
    }
  };

  const effectivePackages: PaymentPackage[] = useMemo(() => {
    if (packages.length > 0) return packages;
    if (Array.isArray(exhaustedPayload?.pricing_options) && exhaustedPayload.pricing_options.length > 0) {
      return exhaustedPayload.pricing_options;
    }
    return [];
  }, [packages, exhaustedPayload]);

  // Compute tier highlights (Most Popular & Best Value) dynamically from fetched packages
  const badgeMap = useMemo(() => {
    const map: Record<number, PackageBadgeType> = {};
    if (effectivePackages.length === 2) {
      const sorted = [...effectivePackages].sort((a, b) => a.tokens - b.tokens);
      map[sorted[1].id] = 'popular';
    } else if (effectivePackages.length >= 3) {
      const byTokens = [...effectivePackages].sort((a, b) => a.tokens - b.tokens);
      const midPkg = byTokens[Math.floor(byTokens.length / 2)];
      const bestValuePkg = [...effectivePackages].sort(
        (a, b) => a.amount_vnd / Math.max(1, a.tokens) - b.amount_vnd / Math.max(1, b.tokens)
      )[0];
      if (bestValuePkg) {
        map[bestValuePkg.id] = 'bestValue';
      }
      if (midPkg && midPkg.id !== bestValuePkg?.id) {
        map[midPkg.id] = 'popular';
      }
    }
    return map;
  }, [effectivePackages]);

  const isTrialExhausted = currentBalance <= 0.25 || trialExhaustedFlag;
  const shouldShowTopupOptions = !packageSelectorHidden || isTrialExhausted;
  const bankInfo = exhaustedPayload?.bank_transfer_info;

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#5e5374] dark:text-[#b4adc2] space-y-3">
        <div className="w-10 h-10 border-4 border-[#d4af5a] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium">{t('payment.loading')}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto overflow-x-hidden p-4 sm:p-6 md:p-8 pb-28 md:pb-12 max-w-6xl mx-auto w-full text-[#1e1435] dark:text-[#f2ede4]">
      {/* Page Header */}
      <header className="mb-6 sm:mb-8 space-y-2">
        <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4]">
          {shouldShowTopupOptions
            ? packageSelectorHidden
              ? isEn
                ? 'Bank Transfer Credit Exchange'
                : 'Nạp Tiền Chuyển Khoản Đổi Điểm'
              : t('payment.title')
            : t('payment.hidden_title')}
        </h2>
        <p className="text-sm sm:text-base text-[#5e5374] dark:text-[#b4adc2] leading-relaxed max-w-2xl">
          {shouldShowTopupOptions
            ? t('payment.subtitle')
            : t('payment.hidden_subtitle')}
        </p>
      </header>

      {/* Current Balance & SePay Guarantee Banner */}
      <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-[#d4af5a]/25 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
              {t('payment.current_balance')}
            </p>
            <p className="text-2xl font-bold text-[#b45309] dark:text-[#d4af5a] tabular-nums">
              {Number(currentBalance).toFixed(2)}{' '}
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
                Tokens
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
            <Zap className="w-3.5 h-3.5" />
            {t('payment.badge_instant')}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#b45309]/10 dark:bg-[#d4af5a]/10 text-[#b45309] dark:text-[#d4af5a] border border-[#b45309]/25 dark:border-[#d4af5a]/25">
            <ShieldCheck className="w-3.5 h-3.5" />
            {t('payment.badge_no_fee')}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.06] text-[#1e1435] dark:text-[#f2ede4] border border-[#e2d6bc] dark:border-white/10">
            {t('payment.badge_lifetime')}
          </span>
        </div>
      </div>

      {/* Package Grid OR Active Free Trial State */}
      {!shouldShowTopupOptions ? (
        <div className="rounded-3xl p-6 sm:p-10 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-[#d4af5a]/30 shadow-sm flex flex-col items-start gap-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 text-[#b45309] dark:text-[#d4af5a] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isEn
                ? `${freeReadingsLimit} Free Trial Readings Active`
                : `Đang áp dụng miễn phí ${freeReadingsLimit} lần đầu`}
            </span>
          </div>
          <div className="space-y-2 max-w-2xl">
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4]">
              {t('payment.hidden_title')}
            </h3>
            <p className="text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
              {t('payment.hidden_subtitle')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                window.location.hash = '#/chat';
              }}
              className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] font-bold text-sm inline-flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity shadow-md"
            >
              <span>{t('payment.hidden_cta_read')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {isTrialExhausted && (
            <div className="rounded-3xl p-5 sm:p-6 bg-amber-500/[0.09] dark:bg-[#d4af5a]/[0.09] border border-[#b45309]/40 dark:border-[#d4af5a]/45 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#b45309]/15 dark:bg-[#d4af5a]/20 border border-[#b45309]/30 dark:border-[#d4af5a]/35 flex items-center justify-center text-[#b45309] dark:text-[#d4af5a] shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-serif font-bold text-[#1e1435] dark:text-[#f2ede4]">
                    {t('payment.transfer_guide_title')}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
                    {exhaustedPayload?.detail || t('payment.trial_exhausted_banner')}
                  </p>
                </div>
              </div>
              {bankInfo?.account_number && (
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#b45309]/20 dark:border-[#d4af5a]/20 text-xs">
                  <span className="font-semibold text-[#5e5374] dark:text-[#b4adc2]">
                    {isEn ? 'Bank:' : 'Ngân hàng:'}{' '}
                    <strong className="text-[#1e1435] dark:text-[#f2ede4]">{bankInfo.bank_brand}</strong>
                  </span>
                  <span className="font-semibold text-[#5e5374] dark:text-[#b4adc2]">
                    {isEn ? 'Account:' : 'Số TK:'}{' '}
                    <strong className="font-mono text-[#b45309] dark:text-[#d4af5a]">
                      {bankInfo.account_number}
                    </strong>
                  </span>
                  {bankInfo.account_holder && (
                    <span className="font-semibold text-[#5e5374] dark:text-[#b4adc2]">
                      {isEn ? 'Holder:' : 'Chủ TK:'}{' '}
                      <strong className="text-[#1e1435] dark:text-[#f2ede4]">{bankInfo.account_holder}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
              {packageSelectorHidden ? t('payment.choose_amount_label') : t('payment.title')}
            </h3>
          </div>

          {effectivePackages.length === 0 ? (
            <div className="p-8 rounded-3xl bg-[#fbf9f4] dark:bg-[#0e0c18] border border-[#e2d6bc] dark:border-white/10 text-center text-sm text-[#5e5374] dark:text-[#b4adc2]">
              {t('payment.empty')}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {effectivePackages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  onSelect={handleCreateInvoice}
                  isProcessing={isProcessing}
                  badgeType={badgeMap[pkg.id] || null}
                  mode={packageSelectorHidden ? 'topup' : 'package'}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Trust Footer: Report Payment Issue + Token & Refund Policy Link */}
      <div className="mt-12 pt-6 border-t border-[#e2d6bc] dark:border-white/10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6">
        <button
          type="button"
          onClick={() => setShowReportForm(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#e2d6bc] dark:border-white/15 bg-[#fbf9f4] dark:bg-[#0e0c18] hover:border-rose-500/50 text-[#5e5374] dark:text-[#b4adc2] hover:text-rose-700 dark:hover:text-rose-300 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{t('payment.report_issue')}</span>
        </button>

        {onOpenPolicy && (
          <button
            type="button"
            onClick={() => onOpenPolicy('payment-policy')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#b45309]/30 dark:border-[#d4af5a]/30 bg-[#b45309]/10 dark:bg-[#d4af5a]/10 hover:bg-[#b45309]/20 dark:hover:bg-[#d4af5a]/20 text-[#b45309] dark:text-[#d4af5a] text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>{t('payment.policy_link')}</span>
          </button>
        )}
      </div>

      {showReportForm && (
        <PaymentReportModal onClose={() => setShowReportForm(false)} />
      )}

      {selectedInvoice && (
        <PaymentInvoiceModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onSuccess={handlePaymentSuccess}
          statusMsg={statusMsg}
        />
      )}
    </div>
  );
};

export default PaymentView;
