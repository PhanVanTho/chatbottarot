import { TarotCard } from '../types';
import { resolveAssetUrl } from '../api';

export type TarotElementType = 'fire' | 'water' | 'air' | 'earth' | 'spirit';

export interface CardBackdropTheme {
  element: TarotElementType;
  elementLabelVi: string;
  elementLabelEn: string;
  gradientDark: string;
  gradientLight: string;
  accentColor: string;
  imageUrl: string | null;
  imageUrlSm: string | null;
  fallbackImageUrl: string | null;
  hasCustomBackdrop: boolean;
  rank: number;
  isMajor: boolean;
}

const ELEMENT_THEMES: Record<
  TarotElementType,
  Omit<
    CardBackdropTheme,
    'element' | 'imageUrl' | 'imageUrlSm' | 'fallbackImageUrl' | 'hasCustomBackdrop' | 'rank' | 'isMajor'
  >
> = {
  fire: {
    elementLabelVi: 'Nguyên Tố Lửa',
    elementLabelEn: 'Element of Fire',
    gradientDark:
      'radial-gradient(circle at 22% 20%, rgba(234, 88, 12, 0.36) 0%, transparent 50%), radial-gradient(circle at 80% 28%, rgba(245, 158, 11, 0.28) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(153, 27, 27, 0.34) 0%, transparent 55%)',
    gradientLight:
      'radial-gradient(circle at 22% 20%, rgba(254, 215, 170, 0.65) 0%, transparent 52%), radial-gradient(circle at 80% 28%, rgba(254, 240, 138, 0.55) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(254, 205, 211, 0.45) 0%, transparent 55%)',
    accentColor: '#f59e0b',
  },
  water: {
    elementLabelVi: 'Nguyên Tố Nước',
    elementLabelEn: 'Element of Water',
    gradientDark:
      'radial-gradient(circle at 20% 22%, rgba(8, 145, 178, 0.36) 0%, transparent 50%), radial-gradient(circle at 82% 24%, rgba(59, 130, 246, 0.30) 0%, transparent 48%), radial-gradient(circle at 50% 86%, rgba(88, 28, 135, 0.32) 0%, transparent 54%)',
    gradientLight:
      'radial-gradient(circle at 20% 22%, rgba(186, 230, 253, 0.68) 0%, transparent 52%), radial-gradient(circle at 82% 24%, rgba(199, 210, 254, 0.58) 0%, transparent 48%), radial-gradient(circle at 50% 86%, rgba(221, 214, 254, 0.48) 0%, transparent 54%)',
    accentColor: '#38bdf8',
  },
  air: {
    elementLabelVi: 'Nguyên Tố Khí',
    elementLabelEn: 'Element of Air',
    gradientDark:
      'radial-gradient(circle at 20% 18%, rgba(99, 102, 241, 0.34) 0%, transparent 50%), radial-gradient(circle at 80% 26%, rgba(148, 163, 184, 0.24) 0%, transparent 46%), radial-gradient(circle at 50% 85%, rgba(14, 116, 144, 0.30) 0%, transparent 54%)',
    gradientLight:
      'radial-gradient(circle at 20% 18%, rgba(224, 231, 255, 0.65) 0%, transparent 50%), radial-gradient(circle at 80% 26%, rgba(226, 232, 240, 0.55) 0%, transparent 46%), radial-gradient(circle at 50% 85%, rgba(207, 250, 254, 0.45) 0%, transparent 54%)',
    accentColor: '#a5b4fc',
  },
  earth: {
    elementLabelVi: 'Nguyên Tố Đất',
    elementLabelEn: 'Element of Earth',
    gradientDark:
      'radial-gradient(circle at 22% 20%, rgba(16, 185, 129, 0.28) 0%, transparent 50%), radial-gradient(circle at 78% 24%, rgba(217, 119, 6, 0.28) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(20, 83, 45, 0.38) 0%, transparent 54%)',
    gradientLight:
      'radial-gradient(circle at 22% 20%, rgba(209, 250, 229, 0.65) 0%, transparent 50%), radial-gradient(circle at 78% 24%, rgba(254, 243, 199, 0.62) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(220, 252, 231, 0.48) 0%, transparent 54%)',
    accentColor: '#34d399',
  },
  spirit: {
    elementLabelVi: 'Tinh Hoa Vũ Trụ',
    elementLabelEn: 'Cosmic Spirit',
    gradientDark:
      'radial-gradient(circle at 18% 18%, rgba(147, 51, 234, 0.38) 0%, transparent 50%), radial-gradient(circle at 82% 22%, rgba(236, 72, 153, 0.26) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(245, 158, 11, 0.20) 0%, transparent 54%)',
    gradientLight:
      'radial-gradient(circle at 18% 18%, rgba(233, 213, 255, 0.68) 0%, transparent 50%), radial-gradient(circle at 82% 22%, rgba(252, 231, 243, 0.58) 0%, transparent 48%), radial-gradient(circle at 50% 85%, rgba(254, 243, 199, 0.50) 0%, transparent 54%)',
    accentColor: '#c084fc',
  },
};

const FIRE_MAJOR = ['sun', 'strength', 'chariot', 'emperor', 'judgement', 'temperance'];
const WATER_MAJOR = ['moon', 'high priestess', 'hanged man', 'death', 'star', 'lovers'];
const AIR_MAJOR = ['fool', 'magician', 'justice', 'hermit', 'tower', 'wheel'];
const EARTH_MAJOR = ['empress', 'hierophant', 'devil', 'world'];

export function normalizeBackdropPath(rawPath?: string | null): string | null {
  if (!rawPath) return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/Tarot_Deck/')) {
    return `/tarot/${trimmed.slice('/Tarot_Deck/'.length)}`;
  }
  if (trimmed.startsWith('Tarot_Deck/')) {
    return `/tarot/${trimmed.slice('Tarot_Deck/'.length)}`;
  }
  return trimmed;
}

export function deriveSmallBackdropPath(backdropPath: string | null): string | null {
  if (!backdropPath) return null;
  if (backdropPath.includes('/backgrounds/') && backdropPath.endsWith('.webp') && !backdropPath.endsWith('-sm.webp')) {
    return backdropPath.slice(0, -5) + '-sm.webp';
  }
  return null;
}

export function getCardRankNumber(card: TarotCard | null): number {
  if (!card) return 0;
  const m = (card.img || '').match(/(\d+)/);
  return m ? Number(m[1]) : 0;
}

export function resolveCardElement(card: TarotCard | string | null): TarotElementType {
  if (!card) return 'spirit';

  const suit = typeof card === 'string' ? '' : (card.suit || '').toLowerCase();
  const elemental = typeof card === 'string' ? '' : (card.Elemental || '').toLowerCase();
  const name = (typeof card === 'string' ? card : card.name || '').toLowerCase();

  if (suit.includes('wand') || elemental.includes('fire') || name.includes('wand')) {
    return 'fire';
  }
  if (suit.includes('cup') || elemental.includes('water') || name.includes('cup')) {
    return 'water';
  }
  if (suit.includes('sword') || elemental.includes('air') || name.includes('sword')) {
    return 'air';
  }
  if (
    suit.includes('pentacle') ||
    suit.includes('coin') ||
    elemental.includes('earth') ||
    name.includes('pentacle') ||
    name.includes('coin')
  ) {
    return 'earth';
  }

  if (FIRE_MAJOR.some((kw) => name.includes(kw))) return 'fire';
  if (WATER_MAJOR.some((kw) => name.includes(kw))) return 'water';
  if (AIR_MAJOR.some((kw) => name.includes(kw))) return 'air';
  if (EARTH_MAJOR.some((kw) => name.includes(kw))) return 'earth';

  return 'spirit';
}

export function getCardBackdropTheme(card: TarotCard | null): CardBackdropTheme {
  const element = resolveCardElement(card);
  const preset = ELEMENT_THEMES[element];

  if (!card) {
    return {
      element,
      ...preset,
      imageUrl: null,
      imageUrlSm: null,
      fallbackImageUrl: null,
      hasCustomBackdrop: false,
      rank: 0,
      isMajor: false,
    };
  }

  const normalizedCustom = normalizeBackdropPath(card.backdrop_url);
  const fallbackImageUrl = card.img ? resolveAssetUrl(`/tarot/cards/${card.img}`) : null;
  const hasCustomBackdrop = Boolean(normalizedCustom);
  const imageUrl = normalizedCustom
    ? resolveAssetUrl(normalizedCustom)
    : fallbackImageUrl;
  const smPath = deriveSmallBackdropPath(normalizedCustom);
  const imageUrlSm = smPath ? resolveAssetUrl(smPath) : null;
  const isMajor = (card.arcana || '').toLowerCase().includes('major');

  return {
    element,
    ...preset,
    imageUrl,
    imageUrlSm,
    fallbackImageUrl,
    hasCustomBackdrop,
    rank: getCardRankNumber(card),
    isMajor,
  };
}
