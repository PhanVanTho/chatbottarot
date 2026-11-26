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
  Filter,
  Layers,
  ArrowRight,
  User,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { confirmDestructive } from '../utils/swal';
import toast from 'react-hot-toast';
import ThemeLanguageControls from './ThemeLanguageControls';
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
    const contextMatch = questionText.match(/(?:Context|Bối cảnh)\s*:\s*(.*?)(?:\s*\(🔑|\Z)/i);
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
    <div className="flex-1 flex flex-col h-full bg-[#f8f6f0] dark:bg-[#0a0a0f] text-[#1e1435] dark:text-white transition-colors duration-300 overflow-hidden">
      {/* ── TOP HEADER ─────────────────────────────────────────── */}
      <header className="h-16 border-b border-black/10 dark:border-white/10 bg-white/85 dark:bg-[#0d0d16]/80 backdrop-blur-md flex items-center justify-between px-4 md:px-8 sticky top-0 z-20 shrink-0 transition-colors duration-300">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-600/10 dark:bg-purple-600/20 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-500/20 shadow-sm">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-500 bg-clip-text text-transparent leading-none">
              {t('history.title')}
            </h1>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 hidden sm:block mt-0.5">
              {sessions.length} {language === 'en' ? 'readings archived' : 'quẻ bài đã lưu'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <ThemeLanguageControls />

          {/* New Reading Action */}
          <button
            onClick={onNavigateToChat}
            className="flex items-center gap-1.5 px-3 py-1.5 md:px-4 md:py-2 text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-xl shadow-md transition-all active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">{t('newReading')}</span>
          </button>

          {/* Clear All History Action */}
          {sessions.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all border border-rose-500/20 active:scale-95"
              title={t('history.clear_all')}
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden md:inline">{t('history.clear_all')}</span>
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN CONTENT AREA ──────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth">
        {/* Banner Intro & Search Bar */}
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 md:p-6 rounded-3xl bg-white/70 dark:bg-[#0e0e1a]/70 border border-amber-400/30 dark:border-white/10 shadow-sm backdrop-blur-md">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('history.search_placeholder')}
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-amber-50/60 dark:bg-black/30 border border-amber-400/30 dark:border-white/10 text-xs md:text-sm text-[#1e1435] dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
              />
            </div>

            {/* Standard 6 Clean Category Filter Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-amber-100/60 dark:bg-white/5 text-[#5a4878] dark:text-gray-400 hover:text-black dark:hover:text-white'
                }`}
              >
                {language === 'en' ? 'All' : 'Tất cả'}
              </button>
              {STANDARD_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    selectedCategory === cat.key
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'bg-amber-100/60 dark:bg-white/5 text-[#5a4878] dark:text-gray-400 hover:text-black dark:hover:text-white'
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
            <div className="w-12 h-12 border-3 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto shadow-md"></div>
            <p className="text-sm font-medium text-purple-600 dark:text-purple-300 animate-pulse">
              {t('connectingStars')}
            </p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredSessions.length === 0 && (
          <div className="max-w-md mx-auto py-20 px-6 text-center space-y-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-purple-600/20 via-pink-600/20 to-amber-500/20 border border-purple-500/30 flex items-center justify-center mx-auto text-purple-500 dark:text-purple-400 shadow-xl">
              <Sparkles className="w-10 h-10 animate-spin-slow" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black text-[#1e1435] dark:text-gray-100">
                {t('history.empty')}
              </h3>
              <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                {t('history.empty_sub')}
              </p>
            </div>
            <button
              onClick={onNavigateToChat}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-sm shadow-lg shadow-purple-500/25 transition-all hover:scale-105 active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('history.start_first_reading')}</span>
            </button>
          </div>
        )}

        {/* Grid of History Cards */}
        {!isLoading && filteredSessions.length > 0 && (
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500 pb-24 md:pb-16">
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
                  className="group relative flex flex-col justify-between p-6 rounded-3xl bg-white/80 dark:bg-[#0e0e1a]/80 border border-amber-400/30 dark:border-white/10 hover:border-purple-500/50 shadow-md hover:shadow-2xl hover:shadow-purple-950/20 transition-all duration-300 hover:-translate-y-1.5 overflow-hidden backdrop-blur-md"
                >
                  {/* Mystic Corner Highlight */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/10 via-amber-500/5 to-transparent rounded-bl-full pointer-events-none transition-opacity group-hover:opacity-100"></div>

                  <div className="space-y-4">
                    {/* Card Header: Timestamp & Domain/Followup Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-purple-500" />
                        <span>{formattedDate}</span>
                      </div>
                      {session.isFollowup ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm border border-blue-400/40 shrink-0 flex items-center gap-1">
                          <span>💬</span>
                          <span>{language === 'en' ? 'FOLLOW-UP' : 'HỎI THÊM'}</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 dark:bg-purple-900/40 border border-purple-400/40 dark:border-purple-500/30 text-purple-700 dark:text-purple-300 shrink-0">
                          {session.field}
                        </span>
                      )}
                    </div>

                    {/* Miniature 3 Drawn Cards */}
                    <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-black/40 border border-amber-300/40 dark:border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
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
                                className="flex flex-col items-center text-center p-1.5 rounded-xl bg-white/70 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:border-amber-400/40 transition-all"
                              >
                                <TarotCardImage
                                  src={cardImg}
                                  alt={cardName}
                                  fallbackSrc="/tarot/mat_sau.png"
                                  className="w-11 sm:w-12 rounded-lg shadow-sm border border-black/10 dark:border-white/10 mb-1"
                                  imgClassName="group-hover:scale-105 transition-transform"
                                />
                                <span className="text-[10px] font-bold text-[#1e1435] dark:text-gray-200 line-clamp-1 leading-tight">
                                  {cardName}
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="col-span-3 text-center py-4 text-xs text-gray-400 italic">
                            {language === 'en' ? '3 Cards Spread' : 'Trải bài 3 lá'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Seeker Context / Question Preview */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5a4878] dark:text-purple-300/60">
                        <User className="w-3 h-3" />
                        <span>{t('chat.seeker_inquiry')}</span>
                      </div>
                      <p className="text-xs text-[#2d1b4e] dark:text-gray-300 line-clamp-2 italic font-medium">
                        "{session.context || session.question}"
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="mt-5 pt-4 border-t border-amber-400/20 dark:border-white/10 flex items-center justify-between gap-3">
                    {session.tokens_charged !== undefined && session.tokens_charged > 0 ? (
                      <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                        <Zap className="w-3 h-3" />
                        <span>{session.tokens_charged.toFixed(2)} tokens</span>
                      </div>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        {language === 'en' ? 'Free / BYOK' : 'Miễn phí'}
                      </span>
                    )}

                    <button
                      onClick={() => handleOpenDetail(session)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md active:scale-95 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.4)]"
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
