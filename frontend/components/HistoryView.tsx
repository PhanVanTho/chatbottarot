import React, { useState, useEffect, useMemo } from 'react';
import { HistoryReadingSession, ChatMessage } from '../types';
import { api, API_ROOT } from '../api';
import HistoryDetailModal from './HistoryDetailModal';
import {
  History,
  Trash2,
  PlusCircle,
  Eye,
  Calendar,
  Sparkles,
  Search,
  Layers,
  User,
  Zap,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { confirmDestructive } from '../utils/swal';
import toast from 'react-hot-toast';
import TarotCardImage from './common/TarotCardImage';

interface HistoryViewProps {
  tarotDeck?: any[];
  onNavigateToChat: () => void;
  siteConfig?: { logo_url: string; site_title: string };
}

/* ── Helper to match card object from deck ─────────────────────── */
const findCardData = (cardName: string, deck: any[] = []): any | null => {
  if (!deck || deck.length === 0 || !cardName) return null;
  const clean = cardName.trim().toLowerCase();
  const direct = deck.find((c) => c.name.toLowerCase() === clean);
  if (direct) return direct;
  return deck.find((c) => clean.includes(c.name.toLowerCase())) || null;
};

/* ── Standard Categories for 100% Clean Filtering ─────────────── */
export type StandardCategoryKey = 'all' | 'tinh_cam' | 'su_nghiep' | 'tai_chinh' | 'hoc_tap' | 'tam_ly';

interface StandardCategory {
  key: StandardCategoryKey;
  labelVi: string;
  labelEn: string;
  keywords: string[];
}

export const STANDARD_CATEGORIES: StandardCategory[] = [
  {
    key: 'tinh_cam',
    labelVi: 'Tình cảm',
    labelEn: 'Love & Relationships',
    keywords: ['tình cảm', 'tinh cam', 'love', 'relationships'],
  },
  {
    key: 'su_nghiep',
    labelVi: 'Sự nghiệp',
    labelEn: 'Career & Purpose',
    keywords: ['sự nghiệp', 'su nghiep', 'career', 'purpose', 'work', 'công việc', 'cong viec'],
  },
  {
    key: 'tai_chinh',
    labelVi: 'Tài chính',
    labelEn: 'Finance & Wealth',
    keywords: ['tài chính', 'tai chinh', 'finance', 'wealth', 'money', 'tiền bạc', 'tien bac'],
  },
  {
    key: 'hoc_tap',
    labelVi: 'Học tập',
    labelEn: 'Studies & Growth',
    keywords: ['học tập', 'hoc tap', 'studies', 'study', 'growth', 'education'],
  },
  {
    key: 'tam_ly',
    labelVi: 'Tâm lý',
    labelEn: 'Mind & Healing',
    keywords: ['tâm lý', 'tam ly', 'mind', 'healing', 'chữa lành', 'chua lanh'],
  },
];

export const normalizeCategory = (fieldStr?: string): StandardCategoryKey | 'other' => {
  if (!fieldStr) return 'other';
  const lower = fieldStr.toLowerCase().trim();
  for (const cat of STANDARD_CATEGORIES) {
    if (cat.keywords.some((kw) => lower.includes(kw))) {
      return cat.key;
    }
  }
  return 'other';
};

/* ── Helper to parse cards & metadata from question/answer ────── */
const parseReadingSession = (
  qLog: any,
  aLog: any,
  deck: any[] = []
): HistoryReadingSession => {
  const questionText = qLog?.content || '';
  const answerText = aLog?.content || '';
  const createdAt = qLog?.timestamp || aLog?.timestamp || new Date().toISOString();

  let cards: string[] = [];
  let field = '';
  let context = '';

  const isFollowup = questionText.includes('[Follow-up]');

  // 1. Try parsing from question text
  // Pattern: "Lá bài: A, B, C | Lĩnh vực: D | [Follow-up]: E"
  // or "Cards: A, B, C | Domain: D | Context: E"
  const cardsMatch = questionText.match(/(?:Cards|Lá bài)\s*:\s*([^|]+)/i);
  if (cardsMatch) {
    cards = cardsMatch[1]
      .split(',')
      .map((c: string) => c.trim())
      .filter(Boolean);
  }

  const domainMatch = questionText.match(/(?:Domain|Lĩnh vực)\s*:\s*([^|]+)/i);
  if (domainMatch) {
    field = domainMatch[1].trim();
  }

  if (isFollowup) {
    const fuMatch = questionText.match(/\[Follow-up\](?::|\s*)(.*)$/i);
    if (fuMatch && fuMatch[1].trim()) {
      context = fuMatch[1].trim();
    } else {
      context = questionText.replace(/\[Follow-up\]/gi, '').trim();
    }
  } else {
    const contextMatch = questionText.match(/(?:Context|Bối cảnh)\s*:\s*(.*?)(?:\s*\(\uD83D\uDD11|$)/i);
    if (contextMatch) {
      context = contextMatch[1].trim();
    } else if (!cardsMatch) {
      context = questionText;
    }
  }

  // 2. Fallback: extract cards from markdown headers if question didn't contain them
  if (cards.length === 0 && answerText) {
    const cardRegex = /###\s*(?:(?:Card|Lá bài)\s*\d*[:\-]?\s*|\d+[\.\)]\s*)?([^\n]+)/gi;
    let m: RegExpExecArray | null;
    while ((m = cardRegex.exec(answerText)) !== null) {
      const raw = m[1].replace(/^(?:Card|Lá bài)\s*\d*[:\-]?\s*/i, '').trim();
      if (raw) cards.push(raw);
      if (cards.length >= 3) break;
    }
  }

  return {
    id: qLog?.id?.replace(/^q-/, '') || aLog?.id?.replace(/^a-/, '') || Date.now(),
    question: questionText,
    answer: answerText,
    tokens_charged: aLog?.tokens_charged,
    created_at: createdAt,
    cards,
    field: field || (isFollowup ? 'Hỏi thêm' : 'Tarot Reading'),
    context: context || questionText,
    isFollowup,
  };
};

const HistoryView: React.FC<HistoryViewProps> = ({
  tarotDeck = [],
  onNavigateToChat,
  siteConfig,
}) => {
  const { t, language } = useLanguage();
  const [sessions, setSessions] = useState<HistoryReadingSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<StandardCategoryKey>('all');
  const [selectedSession, setSelectedSession] = useState<HistoryReadingSession | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load history from API
  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await api.getChatHistory();
      const rawLogs = res.history || [];

      // Pair each user question log with its corresponding assistant answer log
      const pairedSessions: HistoryReadingSession[] = [];
      for (let i = 0; i < rawLogs.length; i++) {
        const item = rawLogs[i];
        if (item.role === 'user') {
          const nextItem = rawLogs[i + 1];
          if (nextItem && nextItem.role === 'assistant') {
            pairedSessions.push(parseReadingSession(item, nextItem, tarotDeck));
            i++; // skip next item since it's already paired
          } else {
            pairedSessions.push(parseReadingSession(item, null, tarotDeck));
          }
        } else if (item.role === 'assistant') {
          // Orphan assistant answer
          pairedSessions.push(parseReadingSession(null, item, tarotDeck));
        }
      }

      // Inherit 3 cards and domain from parent reading for follow-up entries if empty
      pairedSessions.sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );

      for (let i = 0; i < pairedSessions.length; i++) {
        if (pairedSessions[i].isFollowup && (!pairedSessions[i].cards || pairedSessions[i].cards.length === 0)) {
          for (let j = i - 1; j >= 0; j--) {
            if (!pairedSessions[j].isFollowup && pairedSessions[j].cards && pairedSessions[j].cards.length > 0) {
              pairedSessions[i].cards = [...pairedSessions[j].cards];
              if (!pairedSessions[i].field || pairedSessions[i].field === 'Hỏi thêm') {
                pairedSessions[i].field = pairedSessions[j].field;
              }
              break;
            }
          }
        }
      }

      // Sort newest first for viewing
      pairedSessions.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setSessions(pairedSessions);
    } catch (err) {
      console.error('Failed to load history:', err);
      toast.error(language === 'en' ? 'Failed to load reading history.' : 'Không thể tải lịch sử trải bài.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [tarotDeck]);

  // Handle Clear All History
  const handleClearAll = async () => {
    const confirmed = await confirmDestructive(
      t('history.clear_confirm_title'),
      t('history.clear_confirm_text')
    );
    if (confirmed) {
      try {
        await api.deleteChatHistory();
        setSessions([]);
        toast.success(t('history.clear_success'));
      } catch (err: any) {
        toast.error(err.message || 'Lỗi xóa lịch sử');
      }
    }
  };

  // Filtered Sessions with 100% Normalized Categories
  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        s.context?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.field?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.cards || []).some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

      const sessionCatKey = normalizeCategory(s.field);
      const matchesCategory =
        selectedCategory === 'all' || sessionCatKey === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [sessions, searchQuery, selectedCategory]);

  const handleOpenDetail = (session: HistoryReadingSession) => {
    setSelectedSession(session);
    setIsModalOpen(true);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8f6f0] dark:bg-[#07060d] text-[#1e1435] dark:text-[#f2ede4] transition-colors duration-300 overflow-hidden overflow-x-hidden">
      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 space-y-6 scroll-smooth">
        {/* Compact Page Title & Clear Action Strip (avoids double header below App top bar) */}
        <header className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 text-[#b45309] dark:text-[#d4af5a] flex items-center justify-center border border-[#b45309]/25 dark:border-[#d4af5a]/30 shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4] leading-tight truncate">
                {t('history.title')}
              </h1>
              <p className="text-xs text-[#5e5374] dark:text-[#b4adc2] mt-0.5">
                {sessions.length} {language === 'en' ? 'readings archived' : 'quẻ bài đã lưu'}
              </p>
            </div>
          </div>

          {sessions.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="min-h-[44px] flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors border border-rose-500/25 cursor-pointer shrink-0"
              title={t('history.clear_all')}
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>{t('history.clear_all')}</span>
            </button>
          )}
        </header>

        {/* Banner Intro & Search Bar */}
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 md:p-5 rounded-3xl bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-white/10 shadow-sm">
            {/* Search Input */}
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#5e5374] dark:text-[#b4adc2] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('history.search_placeholder')}
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-2xl bg-[#f8f6f0] dark:bg-black/35 border border-[#e2d6bc] dark:border-white/10 text-xs md:text-sm text-[#1e1435] dark:text-[#f2ede4] placeholder-[#8c809e] focus:outline-none focus:border-[#b45309] dark:focus:border-[#d4af5a] transition-colors"
              />
            </div>

            {/* Standard 6 Clean Category Filter Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d]'
                    : 'bg-[#f3efe6] dark:bg-white/5 text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4]'
                }`}
              >
                {language === 'en' ? 'All' : 'Tất cả'}
              </button>
              {STANDARD_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat.key
                      ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d]'
                      : 'bg-[#f3efe6] dark:bg-white/5 text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4]'
                  }`}
                >
                  {language === 'en' ? cat.labelEn : cat.labelVi}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="py-24 text-center space-y-4">
            <div className="w-10 h-10 border-4 border-[#d4af5a] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-[#b45309] dark:text-[#d4af5a] animate-pulse">
              {t('connectingStars')}
            </p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredSessions.length === 0 && (
          <div className="max-w-md mx-auto py-16 px-6 text-center space-y-6 rounded-3xl bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-[#d4af5a]/20 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/30 flex items-center justify-center mx-auto text-[#b45309] dark:text-[#d4af5a]">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4]">
                {sessions.length > 0
                  ? (language === 'en' ? 'No matching readings found' : 'Không tìm thấy quẻ bài phù hợp')
                  : t('history.empty')}
              </h3>
              <p className="text-xs md:text-sm text-[#5e5374] dark:text-[#b4adc2] leading-relaxed">
                {sessions.length > 0
                  ? (language === 'en'
                      ? 'Try clearing your search keyword or switching topic filter.'
                      : 'Thử xóa từ khóa tìm kiếm hoặc chọn lại bộ lọc lĩnh vực.')
                  : t('history.empty_sub')}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {sessions.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-[#e2d6bc] dark:border-white/15 text-[#1e1435] dark:text-[#f2ede4] font-semibold text-xs sm:text-sm hover:border-[#b45309] dark:hover:border-[#d4af5a] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{language === 'en' ? 'Reset Filters' : 'Xóa Bộ Lọc'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onNavigateToChat}
                className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 font-bold text-xs sm:text-sm shadow-sm transition-opacity cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{t('history.start_first_reading')}</span>
              </button>
            </div>
          </div>
        )}

        {/* Grid of History Cards */}
        {!isLoading && filteredSessions.length > 0 && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-24 md:pb-16">
            {filteredSessions.map((session, sIdx) => {
              const formattedDate = session.created_at
                ? new Date(session.created_at).toLocaleString(
                    language === 'en' ? 'en-US' : 'vi-VN',
                    {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    }
                  )
                : '';

              return (
                <div
                  key={session.id || sIdx}
                  className="group relative min-w-0 flex flex-col justify-between p-5 sm:p-6 rounded-3xl bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-white/10 hover:border-[#b45309]/50 dark:hover:border-[#d4af5a]/50 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  <div className="space-y-4">
                    {/* Card Header: Timestamp & Domain/Followup Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-[#5e5374] dark:text-[#b4adc2] font-medium min-w-0">
                        <Calendar className="w-3.5 h-3.5 text-[#b45309] dark:text-[#d4af5a] shrink-0" />
                        <span className="truncate">{formattedDate}</span>
                      </div>
                      {session.isFollowup ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/25 shrink-0 inline-flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" />
                          <span>{language === 'en' ? 'FOLLOW-UP' : 'HỎI THÊM'}</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#b45309]/10 dark:bg-[#d4af5a]/15 border border-[#b45309]/25 dark:border-[#d4af5a]/25 text-[#b45309] dark:text-[#d4af5a] shrink-0">
                          {session.field}
                        </span>
                      )}
                    </div>

                    {/* Miniature 3 Drawn Cards */}
                    <div className="p-3.5 rounded-2xl bg-[#f8f6f0] dark:bg-black/35 border border-[#e2d6bc]/80 dark:border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#b45309] dark:text-[#d4af5a]">
                        <span>{t('history.cards_drawn')}</span>
                        <Layers className="w-3.5 h-3.5" />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {session.cards && session.cards.length > 0 ? (
                          session.cards.slice(0, 3).map((cardName, cIdx) => {
                            const cardData = findCardData(cardName, tarotDeck);
                            const cardImg = cardData?.img
                              ? `${API_ROOT}/tarot/cards/${cardData.img}`
                              : '/tarot/mat_sau.png';

                            return (
                              <div
                                key={cIdx}
                                className="flex flex-col items-center text-center p-1.5 rounded-xl bg-[#fbf9f4] dark:bg-white/5 border border-[#e2d6bc]/70 dark:border-white/10"
                              >
                                <TarotCardImage
                                  src={cardImg}
                                  alt={cardName}
                                  fallbackSrc="/tarot/mat_sau.png"
                                  className="w-11 sm:w-12 rounded-lg shadow-sm border border-black/10 dark:border-white/10 mb-1"
                                  imgClassName="group-hover:scale-105 transition-transform"
                                />
                                <span className="text-[10px] font-bold text-[#1e1435] dark:text-[#f2ede4] line-clamp-1 leading-tight">
                                  {cardName}
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="col-span-3 text-center py-4 text-xs text-[#5e5374] dark:text-[#b4adc2] italic">
                            {language === 'en' ? '3 Cards Spread' : 'Trải bài 3 lá'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Seeker Context / Question Preview */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5e5374] dark:text-[#b4adc2]">
                        <User className="w-3 h-3" />
                        <span>{t('chat.seeker_inquiry')}</span>
                      </div>
                      <p className="text-xs text-[#3b2f4a] dark:text-[#d6d0e0] line-clamp-2 italic font-medium">
                        "{session.context || session.question}"
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="mt-5 pt-4 border-t border-[#e2d6bc]/80 dark:border-white/10 flex items-center justify-between gap-3">
                    {session.tokens_charged !== undefined && session.tokens_charged > 0 ? (
                      <div className="flex items-center gap-1 text-[11px] font-bold text-[#b45309] dark:text-[#d4af5a]">
                        <Zap className="w-3.5 h-3.5" />
                        <span>{session.tokens_charged.toFixed(2)} tokens</span>
                      </div>
                    ) : (
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        {language === 'en' ? 'Free / BYOK' : 'Miễn phí'}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenDetail(session)}
                      className="min-h-[44px] flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 text-xs font-bold transition-opacity cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t('history.view_detail')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── DETAIL MODAL ───────────────────────────────────────── */}
      <HistoryDetailModal
        session={selectedSession}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        tarotDeck={tarotDeck}
        onNewReading={() => {
          setIsModalOpen(false);
          onNavigateToChat();
        }}
      />
    </div>
  );
};

export default HistoryView;
