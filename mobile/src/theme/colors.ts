import React, { createContext, useContext } from 'react';
import { Platform, TextStyle } from 'react-native';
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
    bgPrimary: '#07060d',
    bgSecondary: '#0e0c18',
    bgCard: '#120f1e',
    bgInput: '#181426',
    bgTabBar: '#0a0812',
    borderSubtle: 'rgba(212, 175, 90, 0.22)',
    borderAccent: 'rgba(212, 175, 90, 0.55)',
    accentGold: '#d4af5a',
    accentGoldSoft: 'rgba(212, 175, 90, 0.14)',
    accentPurple: '#a78bfa',
    accentPurpleSoft: 'rgba(167, 139, 250, 0.14)',
    textPrimary: '#f2ede4',
    textSecondary: '#d6d0e0',
    textMuted: '#a59eb0',
    danger: '#fb7185',
    dangerSoft: 'rgba(244, 63, 94, 0.15)',
    success: '#34d399',
    successSoft: 'rgba(16, 185, 129, 0.15)',
    gradientHero: ['#141024', '#0e0c18', '#07060d'],
    gradientButton: ['#1e1435', '#4c1d95', '#92400e'],
  },
  light: {
    mode: 'light',
    bgPrimary: '#f8f6f0',
    bgSecondary: '#f3efe6',
    bgCard: '#fbf9f4',
    bgInput: '#f6f2e9',
    bgTabBar: '#fbf9f4',
    borderSubtle: '#e2d6bc',
    borderAccent: 'rgba(180, 83, 9, 0.42)',
    accentGold: '#b45309',
    accentGoldSoft: 'rgba(180, 83, 9, 0.10)',
    accentPurple: '#6d28d9',
    accentPurpleSoft: 'rgba(109, 40, 217, 0.08)',
    textPrimary: '#1e1435',
    textSecondary: '#3b2f4a',
    textMuted: '#5e5374',
    danger: '#be123c',
    dangerSoft: 'rgba(190, 18, 60, 0.10)',
    success: '#047857',
    successSoft: 'rgba(4, 120, 87, 0.10)',
    gradientHero: ['#f3ebd9', '#f8f6f0', '#fbf9f4'],
    gradientButton: ['#1e1435', '#3b2163', '#92400e'],
  },
};

export const TABLET_CONTENT_MAX_WIDTH = 720;

const SerifFontContext = createContext<boolean>(false);

export const SerifFontProvider: React.FC<{ ready: boolean; children: React.ReactNode }> = ({
  ready,
  children,
}) => React.createElement(SerifFontContext.Provider, { value: ready }, children);

/**
 * Returns Lora Bold when expo-font finishes loading, or system serif fallback (fontWeight <= 700)
 * so headings render crisply with Vietnamese diacritics even offline.
 */
export function useSerifFontStyle(): TextStyle {
  const isLoraReady = useContext(SerifFontContext);
  if (isLoraReady) {
    return { fontFamily: 'Lora_700Bold' };
  }
  return {
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif' }),
    fontWeight: '700',
  };
}
