import { ThemeMode } from '../types';

export interface TarotColorPalette {
  mode: ThemeMode;
  bgPrimary: string;
  bgSecondary: string;
  bgCard: string;
  bgInput: string;
  bgTabBar: string;
  borderSubtle: string;
  borderAccent: string;
  accentGold: string;
  accentGoldSoft: string;
  accentPurple: string;
  accentPurpleSoft: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  gradientHero: readonly [string, string, ...string[]];
  gradientButton: readonly [string, string, ...string[]];
}

export const TAROT_PALETTES: Record<ThemeMode, TarotColorPalette> = {
  dark: {
    mode: 'dark',
    bgPrimary: '#0a0a0f',
    bgSecondary: '#110e1b',
    bgCard: '#13111c',
    bgInput: '#1a1626',
    bgTabBar: '#0d0b14',
    borderSubtle: 'rgba(168, 85, 247, 0.25)',
    borderAccent: 'rgba(245, 158, 11, 0.45)',
    accentGold: '#f59e0b',
    accentGoldSoft: 'rgba(245, 158, 11, 0.14)',
    accentPurple: '#a855f7',
    accentPurpleSoft: 'rgba(168, 85, 247, 0.16)',
    textPrimary: '#f8fafc',
    textSecondary: '#cbd5e1',
    textMuted: '#94a3b8',
    danger: '#fb7185',
    dangerSoft: 'rgba(244, 63, 94, 0.15)',
    success: '#34d399',
    successSoft: 'rgba(16, 185, 129, 0.15)',
    gradientHero: ['#1a1033', '#0d0919', '#0a0a0f'],
    gradientButton: ['#9333ea', '#7e22ce', '#d97706'],
  },
  light: {
    mode: 'light',
    bgPrimary: '#f8f6f0',
    bgSecondary: '#f1ece1',
    bgCard: '#ffffff',
    bgInput: '#faf8f4',
    bgTabBar: '#ffffff',
    borderSubtle: '#e8dcc6',
    borderAccent: 'rgba(180, 83, 9, 0.35)',
    accentGold: '#b45309',
    accentGoldSoft: 'rgba(180, 83, 9, 0.10)',
    accentPurple: '#7e22ce',
    accentPurpleSoft: 'rgba(126, 34, 206, 0.10)',
    textPrimary: '#1e1435',
    textSecondary: '#5e5374',
    textMuted: '#7c7094',
    danger: '#be123c',
    dangerSoft: 'rgba(190, 18, 60, 0.10)',
    success: '#047857',
    successSoft: 'rgba(4, 120, 87, 0.10)',
    gradientHero: ['#f3ebd9', '#f8f6f0', '#ffffff'],
    gradientButton: ['#7e22ce', '#6b21a8', '#b45309'],
  },
};

