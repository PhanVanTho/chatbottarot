import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

interface ThemeLanguageControlsProps {
  compact?: boolean;
}

const ThemeLanguageControls: React.FC<ThemeLanguageControlsProps> = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  const btnHeight = compact ? 'min-h-[36px] min-w-[34px]' : 'min-h-[40px] min-w-[38px]';

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
      {/* Language Switcher Badge (VI | EN) */}
      <div className="flex items-center p-0.5 rounded-xl bg-black/[0.06] dark:bg-white/[0.05] border border-[#e2d6bc] dark:border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => setLanguage('vi')}
          className={`${btnHeight} px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
            language === 'vi'
              ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] shadow-sm'
              : 'text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4]'
          }`}
          title={t('langVi')}
        >
          VI
        </button>
        <button
          type="button"
          onClick={() => setLanguage('en')}
          className={`${btnHeight} px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
            language === 'en'
              ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] shadow-sm'
              : 'text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4]'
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
        className={`${compact ? 'min-w-[40px] min-h-[40px]' : 'min-w-[44px] min-h-[44px]'} rounded-xl bg-black/[0.05] dark:bg-white/[0.05] hover:border-[#b45309]/50 dark:hover:border-[#d4af5a]/50 border border-[#e2d6bc] dark:border-white/10 text-[#b45309] dark:text-[#d4af5a] transition-colors flex items-center justify-center group shrink-0 cursor-pointer`}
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
