import { LanguageCode, TarotCardData } from '../types';
import { normalizeVietnameseNFC } from './i18n';

export interface ParsedCard {
  index: number;
  positionLabel: string;
  rawTitle: string;
  cardName: string;
  cardData: TarotCardData | null;
  body: string;
}

export interface ActionItem {
  title: string;
  description: string;
}

export interface ParsedReading {
  isStructured: boolean;
  intro: string;
  overview: string;
  cards: ParsedCard[];
  adviceNarrative: string;
  actionItems: ActionItem[];
  conclusion: string;
  cosmicTakeaway: string;
  rawAdviceFallback: string;
  cleanedMarkdown: string;
}

export interface ElementBadgeInfo {
  key: 'fire' | 'water' | 'air' | 'earth' | 'spirit';
  label: string;
  color: string;
  bg: string;
}

/**
 * Loại bỏ hoàn toàn các khối <think> / <thought> và chuẩn hóa NFC tiếng Việt.
 */
export const cleanAiResponse = (text: string): string => {
  if (!text) return '';
  let cleaned = String(text);
  cleaned = cleaned.replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, '');
  cleaned = cleaned.replace(/<(?:think|thought)>[\s\S]*?(?=\n?#{2,4}\s)/gi, '');
  cleaned = cleaned.replace(/<(?:think|thought)>[\s\S]*$/gi, '');
  return normalizeVietnameseNFC(cleaned.trim());
};

export const matchCardFromDeck = (title: string, deck: TarotCardData[] = []): TarotCardData | null => {
  if (!deck || deck.length === 0 || !title) return null;
  const cleaned = title.toLowerCase().trim();

  const direct = deck.find((c) => c.name.toLowerCase() === cleaned);
  if (direct) return direct;

  const sorted = [...deck].sort((a, b) => b.name.length - a.name.length);
  const found = sorted.find((c) => {
    const cardName = c.name.toLowerCase();
    const regex = new RegExp(`\\b${cardName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(cleaned);
  });

  return found || null;
};

export const getCardElementInfo = (
  card: TarotCardData | null,
  language: LanguageCode = 'vi'
): ElementBadgeInfo => {
  const isEn = language === 'en';
  if (!card) {
    return {
      key: 'spirit',
      label: isEn ? 'Spirit' : 'Tinh Hoa',
      color: '#a855f7',
      bg: 'rgba(168, 85, 247, 0.16)',
    };
  }

  const suit = (card.suit || '').toLowerCase();
  const elemental = (card.Elemental || '').toLowerCase();

  if (suit.includes('wand') || elemental.includes('fire')) {
    return {
      key: 'fire',
      label: isEn ? 'Fire' : 'Lửa (Fire)',
      color: '#fb7185',
      bg: 'rgba(244, 63, 94, 0.16)',
    };
  }
  if (suit.includes('cup') || elemental.includes('water')) {
    return {
      key: 'water',
      label: isEn ? 'Water' : 'Nước (Water)',
      color: '#22d3ee',
      bg: 'rgba(6, 182, 212, 0.16)',
    };
  }
  if (suit.includes('sword') || elemental.includes('air')) {
    return {
      key: 'air',
      label: isEn ? 'Air' : 'Khí (Air)',
      color: '#fbbf24',
      bg: 'rgba(245, 158, 11, 0.16)',
    };
  }
  if (suit.includes('pentacle') || suit.includes('coin') || elemental.includes('earth')) {
    return {
      key: 'earth',
      label: isEn ? 'Earth' : 'Đất (Earth)',
      color: '#34d399',
      bg: 'rgba(16, 185, 129, 0.16)',
    };
  }

  return {
    key: 'spirit',
    label: isEn ? 'Spirit' : 'Tinh Hoa',
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.16)',
  };
};

export const parseTarotReading = (
  markdown: string,
  deck: TarotCardData[] = [],
  language: LanguageCode = 'vi'
): ParsedReading => {
  const normMarkdown = cleanAiResponse(markdown);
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
      cleanedMarkdown: '',
    };
  }

  try {
    const positionLabels =
      language === 'en' ? ['PAST', 'PRESENT', 'FUTURE'] : ['QUÁ KHỨ', 'HIỆN TẠI', 'TƯƠNG LAI'];

    const overviewMatch = normMarkdown.match(
      /#{2,4}\s*(?:\d*[\.\)]\s*)?(?:luận giải tổng quan|tổng quan năng lượng|tổng quan|general overview|cosmic overview|overview|general interpretation)[\s\S]*?\n([\s\S]*?)(?=#{2,4}|$)/i
    );
    const overview = overviewMatch ? overviewMatch[1].trim() : '';

    const firstHeader = normMarkdown.search(/#{2,4}\s+/);
    const intro = firstHeader > 0 ? cleanAiResponse(normMarkdown.substring(0, firstHeader)) : '';

    const cardSectionRegex =
      /###\s*(?:(?:Lá bài|Card)\s*\d*[:\-]?\s*|\d+[\.\)]\s*)?([^\n]+)\n([\s\S]*?)(?=###|##|$)/gi;
    const cards: ParsedCard[] = [];
    let match: RegExpExecArray | null;
    let cardIdx = 0;

    while ((match = cardSectionRegex.exec(normMarkdown)) !== null) {
      const rawTitle = match[1].trim();
      const body = match[2].trim();
      const cardData = matchCardFromDeck(rawTitle, deck);
      const cardName = cardData
        ? cardData.name
        : rawTitle.replace(/^(?:Lá bài|Card)\s*\d*[:\-]?\s*/i, '').trim();

      cards.push({
        index: cardIdx,
        positionLabel:
          cardIdx < positionLabels.length
            ? positionLabels[cardIdx]
            : language === 'en'
            ? `CARD ${cardIdx + 1}`
            : `LÁ ${cardIdx + 1}`,
        rawTitle,
        cardName,
        cardData,
        body,
      });
      cardIdx++;
      if (cards.length >= 3) break;
    }

    const adviceHeadingRegex =
      /#{2,4}\s*(?:sự kết hợp|lời khuyên|hành động|tổng kết|lời nhắn|thông điệp chung|synthesis & actionable advice|synthesis & advice|synthesis|actionable advice|actionable guidance|advice|actionable|guidance|conclusion|recommendations)[\s\S]*?\n([\s\S]*)$/i;
    const adviceMatch = normMarkdown.match(adviceHeadingRegex);
    let adviceRaw = adviceMatch ? adviceMatch[1].trim() : '';

    if (!adviceRaw && cards.length > 0) {
      const lastCard = cards[cards.length - 1];
      const lastCardIdx = normMarkdown.lastIndexOf(lastCard.body);
      if (lastCardIdx !== -1) {
        const afterCards = normMarkdown.substring(lastCardIdx + lastCard.body.length).trim();
        adviceRaw = afterCards.replace(/^#{1,4}[^\n]*\n/, '').trim();
      }
    }

    const actionItems: ActionItem[] = [];
    const narrativeParagraphs: string[] = [];
    let conclusion = '';

    if (adviceRaw) {
      const rawParas = adviceRaw
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      const listItemRegex = /^\s*(?:(?:\d+)[\.\)]|[\*\-•])\s+(.*)$/;

      for (let pIdx = 0; pIdx < rawParas.length; pIdx++) {
        const para = rawParas[pIdx];
        const lines = para
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        const hasListItems = lines.some((l) => listItemRegex.test(l));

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
                title =
                  language === 'en'
                    ? `Guidance ${actionItems.length + 1}`
                    : `Lời khuyên ${actionItems.length + 1}`;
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

    let cosmicTakeaway = '';
    if (overview) {
      const sentences = overview.split(/(?<=[.!?])\s+/);
      cosmicTakeaway = sentences.slice(0, 2).join(' ');
    } else if (conclusion) {
      cosmicTakeaway = conclusion;
    } else {
      const cleanText = normMarkdown.replace(/#{1,4}[^\n]+/g, '').trim();
      const sentences = cleanText.split(/(?<=[.!?])\s+/);
      cosmicTakeaway = sentences.slice(0, 2).join(' ');
    }

    return {
      isStructured: cards.length > 0 || Boolean(overview),
      intro,
      overview,
      cards,
      adviceNarrative,
      actionItems,
      conclusion,
      cosmicTakeaway: normalizeVietnameseNFC(cosmicTakeaway.replace(/\*\*/g, '').trim()),
      rawAdviceFallback: adviceRaw,
      cleanedMarkdown: normMarkdown,
    };
  } catch {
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
      cleanedMarkdown: normMarkdown,
    };
  }
};

