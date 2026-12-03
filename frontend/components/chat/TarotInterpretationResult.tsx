import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import {
  Sparkles, Star, Moon, Sun, Scroll, Quote, Copy, Check,
  RotateCcw, Compass, CheckCircle2, BookOpen, Layers,
  Flame, Droplets, Wind, Mountain, Share2, ArrowDownCircle,
  ExternalLink, ChevronRight, Eye
} from 'lucide-react';
import { API_ROOT } from '../../api';
import { useLanguage } from '../../contexts/LanguageContext';
import { ElementalBalanceChart } from './ElementalBalanceChart';
import { FollowupChatSection } from './FollowupChatSection';
import { StoryCardModal, StoryCardItem } from '../story/StoryCardModal';
import TarotCardImage from '../common/TarotCardImage';

interface TarotInterpretationResultProps {
  content: string;
  tarotDeck?: any[];
  onNewReading?: () => void;
  seekerQuestion?: string;
  onBalanceUpdate?: (newBalance: number) => void;
  userTokenBalance?: number;
  customApiKey?: string;
  customKeyType?: string;
  userName?: string;
}

interface ParsedCard {
  index: number;
  positionLabel: string;
  rawTitle: string;
  cardName: string;
  cardData: any | null;
  body: string;
}

interface ActionItem {
  title: string;
  description: string;
}

interface ParsedReading {
  isStructured: boolean;
  intro: string;
  overview: string;
  cards: ParsedCard[];
  adviceNarrative: string;
  actionItems: ActionItem[];
  conclusion: string;
  cosmicTakeaway: string;
  rawAdviceFallback: string;
}

/* ── Element detector based on suit / keywords ────────────────── */
const getCardElementInfo = (card: any | null, language: string = 'vi') => {
  const isEn = language === 'en';
  if (!card) {
    return {
      name: isEn ? 'Spirit' : 'Vũ trụ',
      icon: Sparkles,
      color: 'text-purple-400',
      bg: 'bg-purple-950/40',
      border: 'border-purple-500/30',
      aura: 'rgba(168,85,247,0.7)',
    };
  }

  const suit = (card.suit || '').toLowerCase();
  const elemental = (card.Elemental || '').toLowerCase();

  if (suit.includes('wand') || elemental.includes('fire')) {
    return {
      name: isEn ? 'Fire' : 'Lửa (Fire)',
      icon: Flame,
      color: 'text-rose-400',
      bg: 'bg-rose-950/40',
      border: 'border-rose-500/30',
      aura: 'rgba(244,63,94,0.7)',
    };
  }
  if (suit.includes('cup') || elemental.includes('water')) {
    return {
      name: isEn ? 'Water' : 'Nước (Water)',
      icon: Droplets,
      color: 'text-cyan-400',
      bg: 'bg-cyan-950/40',
      border: 'border-cyan-500/30',
      aura: 'rgba(6,182,212,0.7)',
    };
  }
  if (suit.includes('sword') || elemental.includes('air')) {
    return {
      name: isEn ? 'Air' : 'Khí (Air)',
      icon: Wind,
      color: 'text-amber-300',
      bg: 'bg-amber-950/40',
      border: 'border-amber-500/30',
      aura: 'rgba(245,158,11,0.7)',
    };
  }
  if (suit.includes('pentacle') || suit.includes('coin') || elemental.includes('earth')) {
    return {
      name: isEn ? 'Earth' : 'Đất (Earth)',
      icon: Mountain,
      color: 'text-emerald-400',
      bg: 'bg-emerald-950/40',
      border: 'border-emerald-500/30',
      aura: 'rgba(16,185,129,0.7)',
    };
  }

  return {
    name: isEn ? 'Spirit' : 'Tinh hoa (Spirit)',
    icon: Sparkles,
    color: 'text-purple-400',
    bg: 'bg-purple-950/40',
    border: 'border-purple-500/30',
    aura: 'rgba(168,85,247,0.7)',
  };
};

/* ── Card name finder from deck ──────────────────────────────── */
const matchCardFromDeck = (title: string, deck: any[] = []): any | null => {
  if (!deck || deck.length === 0 || !title) return null;
  const cleaned = title.toLowerCase().trim();

  // 1. Direct equality
  const direct = deck.find(c => c.name.toLowerCase() === cleaned);
  if (direct) return direct;

  // 2. Substring match, sorted by name length descending to avoid prefix clashes
  const sorted = [...deck].sort((a, b) => b.name.length - a.name.length);
  const found = sorted.find(c => {
    const cardName = c.name.toLowerCase();
    const regex = new RegExp(`\\b${cardName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(cleaned);
  });

  return found || null;
};

/* ── Clean AI thinking blocks (<think>...</think>) ───────────── */
export const cleanAiResponse = (text: string): string => {
  if (!text) return '';
  let cleaned = String(text);
  // 1. Xóa toàn bộ khối <think>...</think> hoặc <thought>...</thought> (kể cả nhiều dòng, case-insensitive)
  cleaned = cleaned.replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '');
  // 2. Xóa trường hợp thẻ <think> chưa đóng nhưng phía sau có tiêu đề markdown (## hoặc ###)
  cleaned = cleaned.replace(/<(?:think|thought)>[\s\S]*?(?=\n?#{2,4}\s)/gi, '');
  // 3. Xóa trường hợp thẻ <think> chưa đóng ở cuối văn bản hoặc toàn bộ là think
  cleaned = cleaned.replace(/<(?:think|thought)>[\s\S]*$/gi, '');
  return cleaned.trim();
};

/* ── Smart Markdown Parser ───────────────────────────────────── */
const parseTarotReading = (markdown: string, deck: any[] = [], language: string = 'vi'): ParsedReading => {
  const cleanedMarkdown = cleanAiResponse(markdown);
  const normMarkdown = cleanedMarkdown.normalize('NFC');
  if (!normMarkdown) {
    return {
      isStructured: false,
      intro: '',
      overview: '',
      cards: [],
      adviceNarrative: '',
      actionItems: [],
      conclusion: '',
      cosmicTakeaway: '',
      rawAdviceFallback: '',
    };
  }

  try {
    const positionLabels = language === 'en' ? ['PAST', 'PRESENT', 'FUTURE'] : ['QUÁ KHỨ', 'HIỆN TẠI', 'TƯƠNG LAI'];

    // 1. Extract Overview (supports Vietnamese and English headings)
    const overviewMatch = normMarkdown.match(/#{2,4}\s*(?:\d*[\.\)]\s*)?(?:luận giải tổng quan|tổng quan năng lượng|tổng quan|general overview|cosmic overview|overview|general interpretation)[\s\S]*?\n([\s\S]*?)(?=#{2,4}|\Z)/i);
    const overview = overviewMatch ? overviewMatch[1].trim() : '';

    // Intro is text before the first ## or ### (lọc sạch tuyệt đối)
    const firstHeader = normMarkdown.search(/#{2,4}\s+/);
    let intro = firstHeader > 0 ? normMarkdown.substring(0, firstHeader).trim() : '';
    intro = cleanAiResponse(intro);

    // 2. Extract 3 Cards (supports '### 1. Lá bài: [Name]', '### Card 1: [Name]', '### [Name]')
    const cardSectionRegex = /###\s*(?:(?:Lá bài|Card)\s*\d*[:\-]?\s*|\d+[\.\)]\s*)?([^\n]+)\n([\s\S]*?)(?=###|##|\Z)/gi;
    const cards: ParsedCard[] = [];
    let match: RegExpExecArray | null;

    let cardIdx = 0;
    while ((match = cardSectionRegex.exec(normMarkdown)) !== null) {
      const rawTitle = match[1].trim();
      const body = match[2].trim();
      const cardData = matchCardFromDeck(rawTitle, deck);
      const cardName = cardData ? cardData.name : rawTitle.replace(/^(?:Lá bài|Card)\s*\d*[:\-]?\s*/i, '').trim();

      cards.push({
        index: cardIdx,
        positionLabel: cardIdx < positionLabels.length ? positionLabels[cardIdx] : (language === 'en' ? `CARD ${cardIdx + 1}` : `LÁ ${cardIdx + 1}`),
        rawTitle,
        cardName,
        cardData,
        body,
      });
      cardIdx++;
      if (cards.length >= 3) break;
    }

    // 3. Extract Advice Section (Flexible Regex + Fallback after 3rd Card)
    const adviceHeadingRegex = /#{2,4}\s*(?:sự kết hợp|lời khuyên|hành động|tổng kết|lời nhắn|thông điệp chung|synthesis & actionable advice|synthesis & advice|synthesis|actionable advice|actionable guidance|advice|actionable|guidance|conclusion|recommendations)[\s\S]*?\n([\s\S]*?)(?=\Z)/i;
    let adviceMatch = normMarkdown.match(adviceHeadingRegex);
    let adviceRaw = adviceMatch ? adviceMatch[1].trim() : '';

    // Robust Fallback: If heading regex missed, take all content after the last card
    if (!adviceRaw && cards.length > 0) {
      const lastCard = cards[cards.length - 1];
      const lastCardIdx = normMarkdown.lastIndexOf(lastCard.body);
      if (lastCardIdx !== -1) {
        const afterCards = normMarkdown.substring(lastCardIdx + lastCard.body.length).trim();
        adviceRaw = afterCards.replace(/^#{1,4}[^\n]*\n/, '').trim();
      }
    }

    // Parse advice narrative, list items (numbered 1., 2. or bullets *, -, •), and conclusion
    const actionItems: ActionItem[] = [];
    const narrativeParagraphs: string[] = [];
    let conclusion = '';

    if (adviceRaw) {
      const rawParas = adviceRaw.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
      const listItemRegex = /^\s*(?:(?:\d+)[\.\)]|[\*\-•])\s+(.*)$/;

      for (let pIdx = 0; pIdx < rawParas.length; pIdx++) {
        const para = rawParas[pIdx];
        const lines = para.split('\n').map(l => l.trim()).filter(Boolean);
        const hasListItems = lines.some(l => listItemRegex.test(l));

        if (hasListItems) {
          let currentItem: ActionItem | null = null;
          for (const line of lines) {
            const itemMatch = line.match(listItemRegex);
            if (itemMatch) {
              const itemContent = itemMatch[1].trim();
              const boldMatch = itemContent.match(/^\*\*([^\*]+)\*\*[:\-]?\s*([\s\S]*)$/);
              const colonMatch = itemContent.match(/^([^:]{3,60}):\s+([\s\S]*)$/);

              let title = '';
              let description = '';

              if (boldMatch) {
                title = boldMatch[1].replace(/[:\-]$/, '').trim();
                description = boldMatch[2].trim();
              } else if (colonMatch) {
                title = colonMatch[1].trim();
                description = colonMatch[2].trim();
              } else {
                title = language === 'en' ? `Guidance ${actionItems.length + 1}` : `Lời khuyên ${actionItems.length + 1}`;
                description = itemContent;
              }

              currentItem = { title, description };
              actionItems.push(currentItem);
            } else if (currentItem) {
              currentItem.description += ' ' + line;
            } else {
              narrativeParagraphs.push(line);
            }
          }
        } else {
          const isLast = pIdx === rawParas.length - 1;
          const isBlessing = /chúc|hy vọng|vũ trụ|thân mến|may the|universe|blessing|wishing/i.test(para);
          if (isLast || (actionItems.length > 0 && isBlessing)) {
            conclusion = para;
          } else {
            narrativeParagraphs.push(para);
          }
        }
      }
    }

    const adviceNarrative = narrativeParagraphs.join('\n\n');

    // 4. Cosmic Takeaway (Punchy, 1-2 key sentences, strictly NFC)
    let cosmicTakeaway = '';
    if (overview) {
      const sentences = overview.split(/(?<=[.!?])\s+/);
      cosmicTakeaway = sentences.slice(0, 2).join(' ');
    } else if (conclusion) {
      cosmicTakeaway = conclusion;
    } else if (normMarkdown) {
      const cleanText = normMarkdown.replace(/#{1,4}[^\n]+/g, '').trim();
      const sentences = cleanText.split(/(?<=[.!?])\s+/);
      cosmicTakeaway = sentences.slice(0, 2).join(' ');
    }

    if (!cosmicTakeaway) {
      cosmicTakeaway = language === 'en'
        ? 'The universe is sending positive energy to your path. Trust your intuition and embrace your authentic journey.'
        : 'Vũ trụ đang gửi gắm năng lượng tích cực đến hành trình của bạn. Hãy vững tin vào trực giác và yêu thương bản thân.';
    }

    // Clean any surrounding quotes
    cosmicTakeaway = cosmicTakeaway.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();

    const isStructured = cards.length >= 2;

    return {
      isStructured,
      intro,
      overview,
      cards,
      adviceNarrative,
      actionItems,
      conclusion,
      cosmicTakeaway,
      rawAdviceFallback: adviceRaw,
    };
  } catch (err) {
    console.error('Error parsing tarot reading markdown:', err);
    return {
      isStructured: false,
      intro: '',
      overview: '',
      cards: [],
      adviceNarrative: '',
      actionItems: [],
      conclusion: '',
      cosmicTakeaway: '',
      rawAdviceFallback: '',
    };
  }
};

const TarotInterpretationResult: React.FC<TarotInterpretationResultProps> = ({
  content,
  tarotDeck,
  onNewReading,
  seekerQuestion = 'Trải bài 3 lá',
  onBalanceUpdate,
  userTokenBalance = 0,
  customApiKey,
  customKeyType,
  userName
}) => {
  const { t, language } = useLanguage();
  const [viewMode, setViewMode] = useState<'story' | 'tabs'>('story');
  const [activeTab, setActiveTab] = useState<'overview' | 'cards' | 'advice'>('overview');
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);

  // Clean thinking tags and normalize input content strictly to Unicode NFC
  const cleanedContent = useMemo(() => cleanAiResponse(content), [content]);
  const normalizedContent = useMemo(() => (cleanedContent || '').normalize('NFC'), [cleanedContent]);

  // Parse structured sections
  const parsed = useMemo(() => parseTarotReading(normalizedContent, tarotDeck || [], language), [normalizedContent, tarotDeck, language]);

  // Prepare full 3-card array for 9:16 Adaptive Story Export
  const defaultPositions = useMemo(() => {
    return language === 'en'
      ? ['PAST', 'PRESENT', 'FUTURE']
      : ['QUÁ KHỨ', 'HIỆN TẠI', 'TƯƠNG LAI'];
  }, [language]);

  const storyCards: StoryCardItem[] = useMemo(() => {
    const list: StoryCardItem[] = [];

    if (parsed.cards && parsed.cards.length > 0) {
      parsed.cards.slice(0, 3).forEach((c, idx) => {
        list.push({
          name: c.cardName,
          name_vn: c.cardData?.name_vn || c.cardName,
          img: c.cardData?.img ? `/tarot/cards/${c.cardData.img}` : '/tarot/mat_sau.png',
          position: c.positionLabel || defaultPositions[idx] || (language === 'en' ? `CARD ${idx + 1}` : `LÁ ${idx + 1}`),
        });
      });
    }

    // Fallback: if fewer than 3 cards parsed from markdown, cross-reference seekerQuestion
    if (list.length < 3 && seekerQuestion) {
      const mCards = seekerQuestion.match(/(?:Cards|Lá bài)\s*:\s*([^|]+)/i);
      if (mCards) {
        const rawNames = mCards[1].split(',').map((s) => s.trim()).filter(Boolean);
        while (list.length < rawNames.length && list.length < 3) {
          const nextIdx = list.length;
          const nextName = rawNames[nextIdx];
          const matchData = tarotDeck ? tarotDeck.find((c: any) => c.name?.toLowerCase() === nextName.toLowerCase()) : null;
          list.push({
            name: nextName,
            name_vn: matchData?.name_vn || nextName,
            img: matchData?.img ? `/tarot/cards/${matchData.img}` : '/tarot/mat_sau.png',
            position: defaultPositions[nextIdx] || (language === 'en' ? `CARD ${nextIdx + 1}` : `LÁ ${nextIdx + 1}`),
          });
        }
      }
    }

    return list;
  }, [parsed.cards, seekerQuestion, tarotDeck, defaultPositions, language]);

  // Calculate 4-element percentage summary string
  const elementalSummaryText = useMemo(() => {
    if (!storyCards || storyCards.length === 0) return '';
    const getEl = (name: string): 'fire' | 'water' | 'air' | 'earth' => {
      const lower = (name || '').toLowerCase();
      if (lower.includes('wand') || lower.includes('gậy')) return 'fire';
      if (lower.includes('cup') || lower.includes('ly') || lower.includes('cốc')) return 'water';
      if (lower.includes('sword') || lower.includes('kiếm')) return 'air';
      if (lower.includes('pentacle') || lower.includes('tiền') || lower.includes('xu')) return 'earth';
      if (/emperor|strength|temperance|sun|tower|chariot/i.test(lower)) return 'fire';
      if (/priestess|death|moon|hanged|judgement/i.test(lower)) return 'water';
      if (/magician|fool|lovers|justice|star|wheel/i.test(lower)) return 'air';
      if (/empress|hierophant|hermit|devil|world/i.test(lower)) return 'earth';
      const charCode = lower.charCodeAt(0) + (lower.length > 1 ? lower.charCodeAt(lower.length - 1) : 0);
      const elements: Array<'fire' | 'water' | 'air' | 'earth'> = ['fire', 'water', 'air', 'earth'];
      return elements[charCode % 4];
    };

    const counts = { fire: 0, water: 0, air: 0, earth: 0 };
    storyCards.forEach((c) => {
      counts[getEl(c.name)] += 1;
    });
    const total = storyCards.length;
    const parts: string[] = [];
    const isEn = language === 'en';
    if (counts.fire > 0) parts.push(`${Math.round((counts.fire / total) * 100)}% ${isEn ? 'Fire' : 'Lửa'}`);
    if (counts.water > 0) parts.push(`${Math.round((counts.water / total) * 100)}% ${isEn ? 'Water' : 'Nước'}`);
    if (counts.air > 0) parts.push(`${Math.round((counts.air / total) * 100)}% ${isEn ? 'Air' : 'Khí'}`);
    if (counts.earth > 0) parts.push(`${Math.round((counts.earth / total) * 100)}% ${isEn ? 'Earth' : 'Đất'}`);
    return parts.join(' • ');
  }, [storyCards, language]);

  const domainText = useMemo(() => {
    if (!seekerQuestion) return language === 'en' ? 'Destiny Spread' : 'Trải Bài Định Mệnh';
    const m = seekerQuestion.match(/(?:Domain|Lĩnh vực)\s*:\s*([^|]+)/i);
    return m ? m[1].trim() : (language === 'en' ? 'Destiny Spread' : 'Trải Bài Định Mệnh');
  }, [seekerQuestion, language]);

  // Handle smooth scroll to specific card in Story View
  const handleScrollToCard = (cardIdx: number) => {
    if (viewMode === 'tabs') {
      setActiveTab('cards');
      setActiveCardIndex(cardIdx);
    } else {
      const el = document.getElementById(`tarot-card-section-${cardIdx}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  // Copy full reading (lọc sạch tag think)
  const handleCopy = () => {
    navigator.clipboard.writeText(normalizedContent);
    setCopied(true);
    toast.success(t('copySuccess'));
    setTimeout(() => setCopied(false), 2000);
  };

  // Trigger new reading
  const handleStartNewReading = () => {
    if (onNewReading) {
      onNewReading();
    } else {
      window.dispatchEvent(new CustomEvent('tarot:new-reading'));
    }
  };

  // Share reading
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${t('destinyShowcaseTag')} - Tarot Talk`,
        text: parsed.cosmicTakeaway,
        url: window.location.href,
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  /* ════════════════════════════════════════════════════════════
     FALLBACK: Standard Markdown if parsing fails or plain chat
     ════════════════════════════════════════════════════════════ */
  if (!parsed.isStructured) {
    return (
      <div className="relative w-full max-w-4xl mx-auto my-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="bg-white/90 dark:bg-[#0a0a14]/90 backdrop-blur-3xl border border-amber-400/30 dark:border-white/10 rounded-[2.5rem] p-8 md:p-14 shadow-2xl">
          <div className="prose prose-purple dark:prose-invert max-w-none text-[#1e1435] dark:text-gray-200 leading-relaxed font-sans">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {normalizedContent}
            </ReactMarkdown>
          </div>
          {/* Action Bar */}
          <div className="mt-8 pt-6 border-t border-amber-400/20 dark:border-white/10 flex justify-between items-center">
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100/70 dark:bg-white/5 hover:bg-amber-200/70 dark:hover:bg-white/10 text-xs font-bold text-[#2d1b4e] dark:text-purple-300"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? t('btnCopiedReading') : t('btnCopyReading')}
            </button>
            <button
              onClick={handleStartNewReading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-lg"
            >
              <RotateCcw className="w-4 h-4" />
              {t('newReading')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ════════════════════════════════════════════════════════════
     DESTINY SHOWCASE (HỒ SƠ VẬN MỆNH CAO CẤP)
     ════════════════════════════════════════════════════════════ */
  return (
    <div className="relative w-full max-w-6xl xl:max-w-7xl mx-auto my-6 md:my-12 animate-in fade-in slide-in-from-bottom-12 duration-1000 select-text px-2 sm:px-4">

      {/* Ambient background glows */}
      <div className="absolute top-1/4 -left-24 w-[450px] h-[450px] bg-purple-600/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 -right-24 w-[450px] h-[450px] bg-amber-500/10 blur-[140px] rounded-full pointer-events-none" />

      {/* Main Container Card */}
      <div className="bg-white/90 dark:bg-[#0c0c16]/90 backdrop-blur-3xl border border-amber-400/40 dark:border-white/10 rounded-[2rem] md:rounded-[3rem] shadow-[0_15px_50px_rgba(180,140,80,0.15)] dark:shadow-[0_0_100px_rgba(0,0,0,0.8)] p-4 sm:p-6 md:p-10 lg:p-12 relative overflow-hidden">

        {/* Mystic Corner Decors */}
        <div className="absolute top-0 left-0 p-8 opacity-25 dark:opacity-15 pointer-events-none"><Star className="w-8 h-8 text-amber-500 dark:text-purple-400" /></div>
        <div className="absolute top-0 right-0 p-8 opacity-25 dark:opacity-15 pointer-events-none"><Moon className="w-8 h-8 text-amber-500 dark:text-purple-400" /></div>

        {/* ── SHOWCASE HEADER BAR ─────────────────────────────── */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 md:pb-8 mb-6 md:mb-8 border-b border-amber-400/20 dark:border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-2xl bg-gradient-to-tr from-purple-600 to-amber-500 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.5)]">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-[0.24em] text-amber-600 dark:text-amber-400">{t('destinyShowcaseTag')}</span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-100/70 dark:bg-purple-900/40 border border-purple-400/40 dark:border-purple-500/30 text-purple-700 dark:text-purple-300">{t('aiInterpretationTag')}</span>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-black bg-gradient-to-r from-[#1e1435] via-purple-900 to-amber-700 dark:from-white dark:via-purple-100 dark:to-amber-200 bg-clip-text text-transparent tracking-tight truncate">
                {t('destinyShowcaseTitle')}
              </h2>
            </div>
          </div>

          {/* View Mode Switcher (Story View vs Tabs View) */}
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-1.5 p-1 bg-amber-100/60 dark:bg-white/5 rounded-2xl border border-amber-400/30 dark:border-white/10 shadow-inner shrink-0 max-w-full">
            <button
              type="button"
              onClick={() => setViewMode('story')}
              className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                viewMode === 'story'
                  ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                  : 'text-[#5a4878] dark:text-gray-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{t('viewModeStory')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('tabs')}
              className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                viewMode === 'tabs'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                  : 'text-[#5a4878] dark:text-gray-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>{t('viewModeTabs')}</span>
            </button>

            {/* Story Card Modal Trigger */}
            <button
              type="button"
              onClick={() => setIsStoryModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 transition-all cursor-pointer active:scale-95 whitespace-nowrap"
              title={language === 'en' ? 'Export 9:16 Story Card' : 'Xuất thẻ Story 9:16'}
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'en' ? 'Story 9:16' : 'Xuất Story'}</span>
            </button>
          </div>
        </div>

        {/* ── RESPONSIVE DESTINY SHOWCASE LAYOUT ───────────────── */}
        {/* Desktop: 2-Column (Sticky Left: 3 Cards + Elemental Chart, Right: Interpretation Stream) */}
        {/* Mobile: 1-Column Sequential Flow with Night-Reading Optimized Typography */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start">

          {/* ── CỘT TRÁI (LEFT COLUMN - Desktop Sticky Visuals / Mobile Top Row) ── */}
          <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-6 mb-8 lg:mb-0">
            {/* 1. KHỐI TRIỂN LÃM 3 LÁ BÀI */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3 px-1">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-800 dark:text-amber-400 flex items-center gap-1.5 min-w-0">
                  <Eye className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
                  <span className="truncate">{t('deckOpenedTitle')}</span>
                </span>
                <span className="text-[10px] text-[#5a4878] dark:text-purple-300/60 font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
                  3 {language === 'en' ? 'Cards' : 'Lá Bài'}
                </span>
              </div>

              {/* Mobile: Horizontal Swipe Carousel | Tablet: 3-Col Grid | Desktop: Stacked Cards */}
              <div className="flex sm:grid sm:grid-cols-3 lg:flex lg:flex-col overflow-x-auto lg:overflow-x-visible pb-3 sm:pb-0 gap-3 md:gap-4 snap-x snap-mandatory">
                {parsed.cards.map((card, idx) => {
                  const elementInfo = getCardElementInfo(card.cardData, language);
                  const ElementIcon = elementInfo.icon;
                  const cardImg = card.cardData?.img ? `${API_ROOT}/tarot/cards/${card.cardData.img}` : null;
                  const cardKeywords = card.cardData?.keywords || [];

                  return (
                    <div
                      key={idx}
                      onClick={() => handleScrollToCard(idx)}
                      className="group relative cursor-pointer p-3.5 sm:p-4 rounded-2xl bg-amber-50/70 dark:bg-[#0e0e1a]/80 border border-amber-400/30 dark:border-white/10 hover:border-amber-500/60 shadow-md dark:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(168,85,247,0.2)] overflow-hidden min-w-[240px] sm:min-w-0 flex-shrink-0 lg:flex-shrink snap-center"
                    >
                      {/* Card Glow Aura */}
                      <div
                        className="absolute -inset-4 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 pointer-events-none"
                        style={{ background: `radial-gradient(circle, ${elementInfo.aura}, transparent 70%)` }}
                      />

                      {/* Top Badge: Position */}
                      <div className="flex items-center justify-between mb-2 relative z-10">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-100/80 dark:bg-white/5 border border-amber-400/40 dark:border-white/10 text-amber-800 dark:text-amber-300 font-bold">
                          {card.positionLabel}
                        </span>
                        <span className={`flex items-center gap-1 text-[9px] font-bold ${elementInfo.color}`}>
                          <ElementIcon className="w-2.5 h-2.5" />
                          {elementInfo.name.split(' ')[0]}
                        </span>
                      </div>

                      {/* Card Image & Info Preview */}
                      <div className="flex items-center gap-3 relative z-10">
                        {cardImg ? (
                          <div className="relative shrink-0 w-14 sm:w-16 md:w-[72px] rounded-xl overflow-hidden border border-amber-400/30 dark:border-white/20 shadow-md group-hover:border-amber-500/70 transition-colors">
                            <TarotCardImage
                              src={cardImg}
                              alt={card.cardName}
                              fallbackSrc="/tarot/mat_sau.png"
                              eager={true}
                              className="w-full"
                              imgClassName="group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none z-20" />
                          </div>
                        ) : (
                          <div className="w-14 sm:w-16 md:w-[72px] aspect-[7/12] shrink-0 rounded-xl bg-purple-100/60 dark:bg-purple-950/40 border border-purple-400/30 dark:border-purple-500/30 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-black text-[#1e1435] dark:text-white group-hover:text-purple-700 dark:group-hover:text-amber-200 transition-colors truncate">
                            {card.cardName}
                          </h4>
                          <p className="text-[10px] text-[#5a4878] dark:text-purple-300/60 font-medium truncate mt-0.5">
                            {card.cardData?.arcana || (language === 'en' ? 'Tarot Wisdom' : 'Trí tuệ Tarot')}
                          </p>

                          {/* Keywords Preview */}
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {cardKeywords.slice(0, 2).map((kw: string, kIdx: number) => (
                              <span key={kIdx} className="px-1.5 py-0.5 rounded text-[8px] font-semibold text-purple-900 bg-purple-100/80 dark:text-purple-300 dark:bg-purple-950/60 border border-purple-200/60 dark:border-white/5">
                                #{kw}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center gap-1 text-[9px] text-amber-700 dark:text-amber-400/80 font-bold mt-2 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                            <span>{t('viewDetail')}</span>
                            <ChevronRight className="w-2.5 h-2.5 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 1.5. BIỂU ĐỒ 4 NGUYÊN TỐ (ELEMENTAL BALANCE) */}
            <ElementalBalanceChart
              cards={parsed.cards.map((c) => c.cardName)}
              language={language}
            />
          </div>

          {/* ── CỘT PHẢI (RIGHT COLUMN - Desktop Analysis & Action Stream) ── */}
          <div className="lg:col-span-8 space-y-8 min-w-0">

        {/* ── 2. HỘP THÔNG ĐIỆP VŨ TRỤ CỐT LÕI (COSMIC TAKEAWAY) ── */}
        <div className="relative mb-12 p-6 md:p-8 rounded-[2rem] bg-gradient-to-r from-amber-100/90 via-amber-50/95 to-purple-50/80 dark:from-purple-950/40 dark:via-amber-950/25 dark:to-black/60 border border-amber-400/50 dark:border-amber-500/40 shadow-sm dark:shadow-[0_0_50px_rgba(245,158,11,0.12)] overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-20 pointer-events-none">
            <Sparkles className="w-16 h-16 text-amber-500 dark:text-amber-400 animate-pulse" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
            <div className="shrink-0 w-12 h-12 rounded-2xl bg-amber-200/80 dark:bg-amber-500/20 border border-amber-400/60 dark:border-amber-500/40 flex items-center justify-center text-amber-700 dark:text-amber-400 shadow-md">
              <Sparkles className="w-6 h-6 animate-spin-slow" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-700 dark:text-amber-400">
                  {t('cosmicTakeawayTitle')}
                </span>
              </div>
              <p className="font-sans font-medium text-base md:text-lg text-[#1e1435] dark:text-amber-100/95 leading-relaxed tracking-normal">
                "{parsed.cosmicTakeaway}"
              </p>
            </div>
          </div>
        </div>

        {/* ── 3. CHẾ ĐỘ HIỂN THỊ TABS VIEW ─────────────────────── */}
        {viewMode === 'tabs' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Tabs Bar */}
            <div className="flex border-b border-amber-400/20 dark:border-white/10 pb-2 gap-3 overflow-x-auto">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${
                  activeTab === 'overview'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-[#4a3b68] dark:text-gray-400 hover:text-black dark:hover:text-white bg-amber-100/60 dark:bg-white/5'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                {t('tabOverview')}
              </button>
              <button
                onClick={() => setActiveTab('cards')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${
                  activeTab === 'cards'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-[#4a3b68] dark:text-gray-400 hover:text-black dark:hover:text-white bg-amber-100/60 dark:bg-white/5'
                }`}
              >
                <Layers className="w-4 h-4" />
                {t('tabCards')} ({parsed.cards.length})
              </button>
              <button
                onClick={() => setActiveTab('advice')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${
                  activeTab === 'advice'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'text-[#4a3b68] dark:text-gray-400 hover:text-black dark:hover:text-white bg-amber-100/60 dark:bg-white/5'
                }`}
              >
                <Compass className="w-4 h-4" />
                {t('tabAdvice')}
              </button>
            </div>

            {/* Tab: Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                {parsed.intro && (
                  <p className="font-sans font-normal text-[#2d1b4e] dark:text-purple-200/85 text-base md:text-lg leading-relaxed border-l-2 border-purple-500/40 pl-4">
                    {parsed.intro}
                  </p>
                )}
                <div className="p-6 md:p-8 rounded-3xl bg-amber-50/70 dark:bg-[#0e0e1a]/60 border border-amber-400/20 dark:border-white/5 space-y-4">
                  <h3 className="text-xl font-bold text-amber-700 dark:text-amber-300 flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                    {t('energyPictureHeading')}
                  </h3>
                  <div className="text-[#2d1b4e] dark:text-gray-300 leading-relaxed text-base md:text-lg whitespace-pre-line font-medium font-sans">
                    {parsed.overview}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Cards Deep-Dive */}
            {activeTab === 'cards' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Sub Card Switcher */}
                <div className="flex gap-2">
                  {parsed.cards.map((c, cIdx) => (
                    <button
                      key={cIdx}
                      onClick={() => setActiveCardIndex(cIdx)}
                      className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition-all ${
                        activeCardIndex === cIdx
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                          : 'bg-amber-100/60 dark:bg-white/5 text-[#4a3b68] dark:text-gray-400 hover:text-black dark:hover:text-white'
                      }`}
                    >
                      {c.positionLabel}: {c.cardName}
                    </button>
                  ))}
                </div>

                {/* Active Card 2-Column Showcase */}
                {parsed.cards[activeCardIndex] && (
                  <CardDetailTwoColumn card={parsed.cards[activeCardIndex]} language={language} />
                )}
              </div>
            )}

            {/* Tab: Actionable Advice */}
            {activeTab === 'advice' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <ActionableAdviceSection
                  narrative={parsed.adviceNarrative}
                  actionItems={parsed.actionItems}
                  conclusion={parsed.conclusion}
                  rawAdviceFallback={parsed.rawAdviceFallback}
                  language={language}
                />
              </div>
            )}
          </div>
        )}

        {/* ── 4. CHẾ ĐỘ HIỂN THỊ STORY VIEW (TOÀN VĂN LIỀN MẠCH) ── */}
        {viewMode === 'story' && (
          <div className="space-y-14 animate-in fade-in duration-500">
            {/* Greeting intro */}
            {parsed.intro && (
              <div className="text-center max-w-2xl mx-auto py-2">
                <p className="font-sans font-normal text-[#2d1b4e] dark:text-purple-200/85 text-base md:text-lg leading-relaxed">
                  {parsed.intro}
                </p>
                <div className="h-0.5 w-16 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto mt-4 rounded-full" />
              </div>
            )}

            {/* Overview Card */}
            {parsed.overview && (
              <div className="p-6 md:p-8 rounded-[2.5rem] bg-amber-50/70 dark:bg-[#0e0e1a]/60 border border-amber-400/20 dark:border-white/5 relative">
                <h3 className="text-xl md:text-2xl font-black text-amber-700 dark:text-amber-300 uppercase tracking-wide mb-4 flex items-center gap-2.5">
                  <Star className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                  {t('overviewHeading')}
                </h3>
                <div className="text-[#2d1b4e] dark:text-gray-300 leading-relaxed text-base md:text-lg whitespace-pre-line font-medium font-sans">
                  {parsed.overview}
                </div>
              </div>
            )}

            {/* 3 Detailed Cards (2-Column Feature Cards) */}
            <div className="space-y-10">
              <div className="text-center">
                <h3 className="text-xl md:text-2xl font-black bg-gradient-to-r from-[#1e1435] via-purple-800 to-amber-700 dark:from-purple-300 dark:via-pink-300 dark:to-amber-300 bg-clip-text text-transparent uppercase tracking-wider">
                  {t('cardsDetailHeading')}
                </h3>
                <p className="text-xs text-[#5a4878] dark:text-purple-300/50 mt-1">{t('cardsJourneySub')}</p>
              </div>

              {parsed.cards.map((card, idx) => (
                <div key={idx} id={`tarot-card-section-${idx}`}>
                  <CardDetailTwoColumn card={card} language={language} />
                </div>
              ))}
            </div>

            {/* Actionable Advice Section */}
            <ActionableAdviceSection
              narrative={parsed.adviceNarrative}
              actionItems={parsed.actionItems}
              conclusion={parsed.conclusion}
              rawAdviceFallback={parsed.rawAdviceFallback}
              language={language}
            />
          </div>
        )}

        {/* ── 5. THANH CÔNG CỤ TIỆN ÍCH (ACTION BAR) ──────────── */}
        <div className="mt-14 pt-8 border-t border-amber-400/20 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={handleCopy}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-100/60 dark:bg-white/5 hover:bg-amber-200/60 dark:hover:bg-white/10 border border-amber-400/30 dark:border-white/10 text-xs font-bold text-[#2d1b4e] dark:text-purple-200 hover:text-purple-700 dark:hover:text-white transition-all active:scale-95 shadow-sm dark:shadow-md"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4 text-purple-600 dark:text-purple-400" />}
              <span>{copied ? t('btnCopiedReading') : t('btnCopyReading')}</span>
            </button>

            <button
              onClick={handleShare}
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-amber-100/60 dark:bg-white/5 hover:bg-amber-200/60 dark:hover:bg-white/10 border border-amber-400/30 dark:border-white/10 text-xs font-bold text-[#2d1b4e] dark:text-purple-200 hover:text-purple-700 dark:hover:text-white transition-all active:scale-95 shadow-sm dark:shadow-md"
              title={t('btnShareReading')}
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleStartNewReading}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-sm font-black text-white shadow-[0_10px_30px_rgba(168,85,247,0.4)] hover:shadow-purple-500/60 transition-all hover:-translate-y-0.5 active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('btnNewReadingAction')}</span>
          </button>
        </div>

        {/* ── 6. ĐỐI THOẠI SÂU TIẾP NỐI (FOLLOW-UP INQUIRY SECTION) ── */}
        <FollowupChatSection
          originalQuestion={seekerQuestion}
          originalAnswer={normalizedContent}
          cards={parsed.cards.map((c) => c.cardName)}
          language={language}
          userTokenBalance={userTokenBalance}
          onBalanceUpdated={onBalanceUpdate}
          customApiKey={customApiKey}
          customKeyType={customKeyType}
        />

        {/* Mystic Seal at bottom */}
        <div className="mt-12 text-center">
          <div className="inline-block relative">
            <div className="absolute inset-0 bg-amber-500/20 blur-xl rounded-full animate-pulse" />
            <div className="relative border border-amber-500/50 dark:border-amber-500/40 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.4em] text-amber-800 dark:text-amber-400/90 bg-amber-100/80 dark:bg-black/60 shadow-sm dark:shadow-lg">
              {t('cosmicDecree')}
            </div>
          </div>
        </div>

          </div> {/* End Right Column */}
        </div> {/* End Responsive 2-Col / 1-Col Destiny Grid */}
      </div>

      {/* Story Card Exporter Modal (Adaptive 3-Card Spread) */}
      {storyCards.length > 0 && (
        <StoryCardModal
          isOpen={isStoryModalOpen}
          onClose={() => setIsStoryModalOpen(false)}
          cards={storyCards}
          title={language === 'en' ? 'Destiny Spread: Past • Present • Future' : 'Bản Đồ Chỉ Dẫn Định Mệnh'}
          takeaway={parsed.cosmicTakeaway || parsed.conclusion || parsed.overview}
          field={domainText}
          elementalSummary={elementalSummaryText}
          seekerName={userName || (language === 'en' ? 'Destined Seeker' : 'Lữ Khách Hữu Duyên')}
          language={language}
        />
      )}
    </div>
  );
};

/* ── SUB-COMPONENT: 2-COLUMN CARD DETAIL ─────────────────────── */
interface CardDetailProps {
  card: ParsedCard;
  language?: string;
}

const CardDetailTwoColumn: React.FC<CardDetailProps> = ({ card, language = 'vi' }) => {
  const elementInfo = getCardElementInfo(card.cardData, language);
  const ElementIcon = elementInfo.icon;
  const cardImg = card.cardData?.img ? `${API_ROOT}/tarot/cards/${card.cardData.img}` : null;
  const keywords = card.cardData?.keywords || [];

  return (
    <div className="p-4 sm:p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-white/95 dark:bg-[#0e0e1a]/85 border border-amber-400/30 dark:border-purple-900/40 shadow-lg dark:shadow-2xl relative overflow-hidden transition-all hover:border-amber-500/50 dark:hover:border-purple-500/40">
      {/* Background radial glow */}
      <div
        className="absolute -top-12 -left-12 w-80 h-80 rounded-full blur-[100px] opacity-25 pointer-events-none"
        style={{ background: elementInfo.aura }}
      />

      <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-center md:items-start relative z-10">

        {/* CỘT TRÁI (VISUAL 3D) */}
        <div className="shrink-0 flex flex-col items-center gap-4 w-full md:w-56">
          {/* Position Tag */}
          <div className="px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest bg-amber-100/90 dark:bg-purple-950/60 border border-amber-400/50 dark:border-purple-500/40 text-amber-800 dark:text-amber-300 shadow-sm">
            {card.positionLabel}
          </div>

          {/* Card Image with 3D tilt */}
          <div className="relative group/img perspective-1000">
            <div
              className="absolute -inset-4 rounded-3xl blur-2xl opacity-40 group-hover/img:opacity-80 transition-opacity duration-700 pointer-events-none"
              style={{ background: `radial-gradient(circle, ${elementInfo.aura}, transparent 70%)` }}
            />
            {cardImg ? (
              <TarotCardImage
                src={cardImg}
                alt={card.cardName}
                fallbackSrc="/tarot/mat_sau.png"
                className="relative w-44 md:w-52 rounded-2xl border-2 border-amber-400/40 dark:border-white/20 shadow-xl transition-all duration-700 group-hover/img:scale-105 group-hover/img:rotate-1"
                style={{
                  transform: 'rotateY(-4deg) rotateX(2deg)',
                }}
              />
            ) : (
              <div className="w-44 md:w-52 aspect-[7/12] rounded-2xl bg-amber-100/50 dark:bg-purple-950/50 border border-amber-400/40 dark:border-purple-500/30 flex items-center justify-center">
                <Sparkles className="w-12 h-12 text-purple-600 dark:text-purple-400" />
              </div>
            )}
          </div>

          {/* Elemental & Arcana Badges */}
          <div className="w-full space-y-2 text-center">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold ${elementInfo.bg} ${elementInfo.border} ${elementInfo.color} border shadow-sm`}>
              <ElementIcon className="w-3.5 h-3.5" />
              <span>{language === 'en' ? `Element: ${elementInfo.name}` : `Nguyên tố ${elementInfo.name}`}</span>
            </div>

            <div className="text-[11px] font-bold text-[#5a4878] dark:text-gray-400 block">
              {card.cardData?.arcana || (language === 'en' ? 'Tarot Wisdom' : 'Trí tuệ Tarot')}
            </div>

            {/* Keyword tags */}
            {keywords.length > 0 && (
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {keywords.map((kw: string, kIdx: number) => (
                  <span key={kIdx} className="px-2 py-0.5 rounded-md text-[10px] font-medium text-purple-900 bg-purple-100/80 dark:text-purple-300 dark:bg-purple-950/60 border border-purple-200/60 dark:border-white/5">
                    #{kw}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CỘT PHẢI (INTERPRETATION & TYPOGRAPHY) */}
        <div className="flex-1 w-full space-y-4">
          <div className="border-b border-amber-400/20 dark:border-white/10 pb-4">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-purple-600 dark:text-purple-400">
              {language === 'en' ? 'Detailed Interpretation' : 'Chi Tiết Luận Giải'}
            </span>
            <h3 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-[#1e1435] via-purple-900 to-amber-700 dark:from-amber-200 dark:via-white dark:to-purple-200 bg-clip-text text-transparent mt-1">
              {card.cardName}
            </h3>
          </div>

          {/* Formatted body paragraphs with night-reading optimized typography */}
          <div className="text-[#2d1b4e] dark:text-purple-100/90 leading-relaxed text-base md:text-lg font-medium space-y-4 font-sans">
            {card.body.split(/\n\s*\n/).map((para, pIdx) => {
              if (!para.trim()) return null;
              return (
                <p key={pIdx} className="leading-relaxed">
                  <FormattedParagraph text={para} />
                </p>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── SUB-COMPONENT: ACTIONABLE ADVICE SECTION ────────────────── */
interface ActionableAdviceProps {
  narrative: string;
  actionItems: ActionItem[];
  conclusion: string;
  rawAdviceFallback?: string;
  language?: string;
}

const ActionableAdviceSection: React.FC<ActionableAdviceProps> = ({
  narrative,
  actionItems,
  conclusion,
  rawAdviceFallback,
  language = 'vi',
}) => {
  return (
    <div className="p-6 md:p-10 rounded-[2.5rem] bg-white/95 dark:bg-[#0e0e1a]/85 border border-amber-400/30 dark:border-purple-500/30 shadow-lg dark:shadow-2xl relative overflow-hidden space-y-8 font-sans">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Compass className="w-5 h-5 text-amber-500 dark:text-amber-400" />
          <span className="text-xs font-black uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400">
            {language === 'en' ? 'Actionable Guidance' : 'Kim Chỉ Nam Hành Động'}
          </span>
        </div>
        <h3 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-[#1e1435] via-purple-900 to-amber-700 dark:from-white dark:via-purple-100 dark:to-amber-200 bg-clip-text text-transparent">
          {language === 'en' ? 'Synthesis & Advice' : 'Sự Kết Hợp Năng Lượng & Lời Khuyên'}
        </h3>
      </div>

      {/* Narrative Synthesis */}
      {narrative && (
        <div className="text-[#2d1b4e] dark:text-gray-200 leading-relaxed text-base md:text-lg font-medium space-y-4">
          {narrative.split(/\n\s*\n/).map((para, pIdx) => (
            <p key={pIdx} className="leading-relaxed">
              <FormattedParagraph text={para.trim()} />
            </p>
          ))}
        </div>
      )}

      {/* Actionable Checklist */}
      {actionItems.length > 0 ? (
        <div className="space-y-4 pt-2">
          <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#5a4878] dark:text-purple-300/80">
            {language === 'en' ? '✦ Tailored advice for your journey:' : '✦ Lời khuyên cụ thể dành cho bạn:'}
          </h4>
          <div className="grid gap-4">
            {actionItems.map((item, idx) => (
              <div
                key={idx}
                className="p-5 md:p-6 rounded-2xl bg-amber-50/60 dark:bg-white/[0.03] hover:bg-amber-100/60 dark:hover:bg-white/[0.06] border border-amber-300/40 dark:border-white/10 hover:border-purple-500/40 transition-all duration-300 flex items-start gap-4 shadow-sm"
              >
                <div className="shrink-0 w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-600/20 border border-purple-400/40 dark:border-purple-500/40 flex items-center justify-center text-purple-600 dark:text-purple-300 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex-1 space-y-1">
                  <h5 className="text-base font-black text-amber-700 dark:text-amber-300">
                    {item.title}
                  </h5>
                  <p className="text-sm md:text-base text-[#2d1b4e] dark:text-gray-300 leading-relaxed">
                    <FormattedParagraph text={item.description} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : rawAdviceFallback ? (
        /* Robust fallback when no individual action items were parsed: render full advice text */
        <div className="space-y-4 pt-2">
          <div className="text-[#2d1b4e] dark:text-gray-200 leading-relaxed text-base md:text-lg font-medium space-y-4">
            {rawAdviceFallback.split(/\n\s*\n/).map((para, pIdx) => (
              <p key={pIdx} className="leading-relaxed">
                <FormattedParagraph text={para.trim()} />
              </p>
            ))}
          </div>
        </div>
      ) : null}

      {/* Conclusion / Blessing */}
      {conclusion && (
        <div className="pt-6 border-t border-amber-400/20 dark:border-white/10 mt-6">
          <div className="p-4 md:p-6 rounded-2xl bg-purple-100/70 dark:bg-purple-950/30 border border-purple-400/30 dark:border-purple-500/20 text-center">
            <p className="font-sans font-medium text-base md:text-lg text-[#2d1b4e] dark:text-purple-200 leading-relaxed max-w-2xl mx-auto">
              "<FormattedParagraph text={conclusion} />"
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── HELPER: Formatted Paragraph with Bold Amber Highlights & Strict NFC ──── */
const FormattedParagraph: React.FC<{ text: string }> = ({ text }) => {
  const norm = (text || '').normalize('NFC');
  // Replace **bold** with <strong class="text-amber-300 font-bold">
  const parts = norm.split(/(\*\*[^\*]+\*\*)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="text-amber-300 font-bold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
};

export default TarotInterpretationResult;
