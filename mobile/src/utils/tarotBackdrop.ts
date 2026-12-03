import { resolveAssetUrl } from '../config/env';
import { resolveCardImage } from '../services/api';
import { TarotCardData } from '../types';

export type TarotElementType = 'fire' | 'water' | 'air' | 'earth' | 'spirit';

export interface MobileCardBackdropTheme {
  element: TarotElementType;
  elementLabelVi: string;
  elementLabelEn: string;
  colorsDark: readonly [string, string, string];
  colorsLight: readonly [string, string, string];
  accentColor: string;
  imageUrl: string | null;
  fallbackImageUrl: string | null;
  hasCustomBackdrop: boolean;
}

export const DEFAULT_AMBIENT_COLORS_DARK: readonly [string, string, string] = [
  'rgba(88, 28, 135, 0.36)',
  'rgba(15, 52, 67, 0.42)',
  'rgba(180, 83, 9, 0.16)',
];

export const DEFAULT_AMBIENT_COLORS_LIGHT: readonly [string, string, string] = [
  'rgba(221, 214, 254, 0.58)',
  'rgba(254, 243, 199, 0.55)',
  'rgba(224, 242, 254, 0.42)',
];

const ELEMENT_PRESETS: Record<
  TarotElementType,
  Omit<MobileCardBackdropTheme, 'element' | 'imageUrl' | 'fallbackImageUrl' | 'hasCustomBackdrop'>
> = {
  fire: {
    elementLabelVi: 'Nguyên Tố Lửa',
    elementLabelEn: 'Element of Fire',
    colorsDark: [
      'rgba(234, 88, 12, 0.42)',
      'rgba(245, 158, 11, 0.28)',
      'rgba(127, 29, 29, 0.45)',
    ],
    colorsLight: [
      'rgba(254, 215, 170, 0.65)',
      'rgba(254, 240, 138, 0.52)',
      'rgba(254, 205, 211, 0.45)',
    ],
    accentColor: '#f59e0b',
  },
  water: {
    elementLabelVi: 'Nguyên Tố Nước',
    elementLabelEn: 'Element of Water',
    colorsDark: [
      'rgba(8, 145, 178, 0.42)',
      'rgba(59, 130, 246, 0.32)',
      'rgba(88, 28, 135, 0.40)',
    ],
    colorsLight: [
      'rgba(186, 230, 253, 0.68)',
      'rgba(199, 210, 254, 0.56)',
      'rgba(221, 214, 254, 0.48)',
    ],
    accentColor: '#38bdf8',
  },
  air: {
    elementLabelVi: 'Nguyên Tố Khí',
    elementLabelEn: 'Element of Air',
    colorsDark: [
      'rgba(99, 102, 241, 0.40)',
      'rgba(148, 163, 184, 0.25)',
      'rgba(14, 116, 144, 0.38)',
    ],
    colorsLight: [
      'rgba(224, 231, 255, 0.66)',
      'rgba(226, 232, 240, 0.56)',
      'rgba(207, 250, 254, 0.46)',
    ],
    accentColor: '#a5b4fc',
  },
  earth: {
    elementLabelVi: 'Nguyên Tố Đất',
    elementLabelEn: 'Element of Earth',
    colorsDark: [
      'rgba(16, 185, 129, 0.34)',
      'rgba(217, 119, 6, 0.30)',
      'rgba(20, 83, 45, 0.45)',
    ],
    colorsLight: [
      'rgba(209, 250, 229, 0.66)',
      'rgba(254, 243, 199, 0.60)',
      'rgba(220, 252, 231, 0.48)',
    ],
    accentColor: '#34d399',
  },
  spirit: {
    elementLabelVi: 'Tinh Hoa Vũ Trụ',
    elementLabelEn: 'Cosmic Spirit',
    colorsDark: [
      'rgba(147, 51, 234, 0.44)',
      'rgba(236, 72, 153, 0.28)',
      'rgba(245, 158, 11, 0.22)',
    ],
    colorsLight: [
      'rgba(233, 213, 255, 0.68)',
      'rgba(252, 231, 243, 0.56)',
      'rgba(254, 243, 199, 0.50)',
    ],
    accentColor: '#c084fc',
  },
};

const FIRE_MAJOR = ['sun', 'strength', 'chariot', 'emperor', 'judgement', 'temperance'];
const WATER_MAJOR = ['moon', 'high priestess', 'hanged man', 'death', 'star', 'lovers'];
const AIR_MAJOR = ['fool', 'magician', 'justice', 'hermit', 'tower', 'wheel'];
const EARTH_MAJOR = ['empress', 'hierophant', 'devil', 'world'];

export function resolveMobileCardElement(card: TarotCardData | string | null): TarotElementType {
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

export function getMobileCardBackdropTheme(card: TarotCardData | null | undefined): MobileCardBackdropTheme {
  const element = resolveMobileCardElement(card ?? null);
  const preset = ELEMENT_PRESETS[element];

  if (!card) {
    return {
      element,
      ...preset,
      imageUrl: null,
      fallbackImageUrl: null,
      hasCustomBackdrop: false,
    };
  }

  const fallbackImageUrl = card.img ? resolveCardImage(card.img) : null;
  const hasCustomBackdrop = Boolean(card.backdrop_url);
  const imageUrl = card.backdrop_url
    ? resolveAssetUrl(card.backdrop_url)
    : fallbackImageUrl;

  return {
    element,
    ...preset,
    imageUrl,
    fallbackImageUrl,
    hasCustomBackdrop,
  };
}

