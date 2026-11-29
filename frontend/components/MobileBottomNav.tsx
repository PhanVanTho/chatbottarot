import React from 'react';
import { Home, Sparkles, Sun, History, Zap } from 'lucide-react';
import { View } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface MobileBottomNavProps {
  currentView: View;
  onNavigateView: (view: View) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  onNavigateView,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const items: Array<{
    id: View;
    label: string;
    icon: React.ReactNode;
    accent?: boolean;
  }> = [
    {
      id: 'landing',
      label: isEn ? 'Home' : 'Trang Chủ',
      icon: <Home className="w-4 h-4" />,
    },
    {
      id: 'daily',
      label: isEn ? 'Daily' : 'Quẻ Ngày',
      icon: <Sun className="w-4 h-4" />,
    },
    {
      id: 'chat',
      label: isEn ? 'Read' : 'Trải Bài',
      icon: <Sparkles className="w-4 h-4" />,
      accent: true,
    },
    {
      id: 'history',
      label: isEn ? 'History' : 'Lịch Sử',
      icon: <History className="w-4 h-4" />,
    },
    {
      id: 'payment',
      label: isEn ? 'Tokens' : 'Năng Lượng',
      icon: <Zap className="w-4 h-4" />,
    },
  ];

  return (
    <nav
      aria-label={isEn ? 'Mobile navigation' : 'Điều hướng nhanh trên di động'}
      className="md:hidden shrink-0 z-30 border-t border-[#e2d6bc] dark:border-white/10 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/95 backdrop-blur-md px-1.5 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.45rem)]"
    >
      <div className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#b45309]/12 dark:bg-[#d4af5a]/15 text-[#b45309] dark:text-[#d4af5a]'
                  : item.accent
                  ? 'text-[#1e1435] dark:text-[#f2ede4] bg-black/[0.04] dark:bg-white/[0.04]'
                  : 'text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4]'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full leading-none">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;

