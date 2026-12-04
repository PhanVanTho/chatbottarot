import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppStorage } from '../services/storage';
import { LanguageCode } from '../types';
import { getTranslator, TranslationKey } from '../utils/i18n';

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>('vi');

  useEffect(() => {
    AppStorage.getLanguage().then((saved) => setLanguageState(saved));
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    AppStorage.setLanguage(lang).catch(() => {});
  };

  const toggleLanguage = () => {
    setLanguage(language === 'vi' ? 'en' : 'vi');
  };

  const t = getTranslator(language);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
};

