import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppStorage } from '../services/storage';
import { TAROT_PALETTES, TarotColorPalette } from '../theme/colors';
import { ThemeMode } from '../types';

interface ThemeContextValue {
  theme: ThemeMode;
  colors: TarotColorPalette;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('dark');

  useEffect(() => {
    AppStorage.getTheme().then((saved) => setThemeState(saved));
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    AppStorage.setTheme(mode).catch(() => {});
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colors: TAROT_PALETTES[theme],
        isDark: theme === 'dark',
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
};

