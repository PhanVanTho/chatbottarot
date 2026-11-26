import React from 'react';
import { Sun, Moon, Globe } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

interface ThemeLanguageControlsProps {
  compact?: boolean;
}

const ThemeLanguageControls: React.FC<ThemeLanguageControlsProps> = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
      {/* Language Switcher Badge (VI | EN) */}
      <div className="flex items-center p-0.5 rounded-xl bg-black/10 dark:bg-white/5 border border-black/10 dark:border-white/10 shadow-inner shrink-0">
        <button
          type="button"
          onClick={() => setLanguage('vi')}
          className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-black transition-all whitespace-nowrap cursor-pointer ${
            language === 'vi'
              ? 'bg-purple-600 text-white shadow-md scale-100'
              : 'text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-white'
          }`}
          title={t('langVi')}
        >
          VI
        </button>
        <button
          type="button"
          onClick={() => setLanguage('en')}
          className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-black transition-all whitespace-nowrap cursor-pointer ${
            language === 'en'
              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md scale-100'
              : 'text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-white'
          }`}
          title={t('langEn')}
        >
          EN
        </button>
      </div>

      {/* Theme Toggle Button (Sun / Moon) */}
      <button
        type="button"
        onClick={toggleTheme}
        className="p-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-black/10 dark:border-white/10 text-amber-600 dark:text-amber-300 transition-all active:scale-95 shadow-sm group shrink-0 cursor-pointer"
        title={theme === 'dark' ? t('themeLight') : t('themeDark')}
        aria-label="Toggle Theme"
      >
        {theme === 'dark' ? (
          <Sun className="w-4 h-4 transition-transform duration-500 group-hover:rotate-45" />
        ) : (
          <Moon className="w-4 h-4 transition-transform duration-500 group-hover:-rotate-12" />
        )}
      </button>
    </div>
  );
};

export default ThemeLanguageControls;
