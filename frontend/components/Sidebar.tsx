import React, { useEffect, useState } from 'react';
import { User, View } from '../types';
import { api, API_ROOT } from '../api';
import { ShieldCheck, X } from 'lucide-react';
import { BrandIconMark } from './common/BrandLogo';
import { APP_VERSION } from '../utils/version';
import { PolicyTabId } from '../utils/legalContent';
import { useLanguage } from '../contexts/LanguageContext';
import ThemeLanguageControls from './ThemeLanguageControls';

interface SidebarProps {
  user: User | null;
  currentView: View;
  isOpen: boolean;
  onClose: () => void;
  onViewChange: (view: View) => void;
  onLogout: () => void;
  siteConfig?: { logo_url: string; site_title: string };
  onOpenPolicy?: (tab?: PolicyTabId) => void;
  onOpenAuth?: () => void;
}

/**
 * Collapsible Off-Canvas Drawer Navigation (Mặc định thu gọn trên cả PC & Mobile, sổ ra mượt khi cần).
 */
const Sidebar: React.FC<SidebarProps> = ({
  user,
  currentView,
  isOpen,
  onClose,
  onViewChange,
  onLogout,
  siteConfig,
  onOpenPolicy,
  onOpenAuth,
}) => {
  const [imgError, setImgError] = React.useState(false);
  const [packageSelectorHidden, setPackageSelectorHidden] = useState(true);
  const [trialExhaustedFlag, setTrialExhaustedFlag] = useState(() => {
    try {
      return sessionStorage.getItem('tarot_free_trial_exhausted') === '1';
    } catch {
      return false;
    }
  });
  const { t, language } = useLanguage();

  useEffect(() => {
    api
      .getSiteConfig()
      .then((cfg) => {
        if (typeof cfg?.package_selector_hidden_by_default === 'boolean') {
          setPackageSelectorHidden(cfg.package_selector_hidden_by_default);
        }
      })
      .catch(() => {
        // Fallback to hidden by default
      });

    const onConfigUpdated = (ev: any) => {
      if (typeof ev?.detail?.package_selector_hidden_by_default === 'boolean') {
        setPackageSelectorHidden(ev.detail.package_selector_hidden_by_default);
      }
    };
    const onTrialExhausted = () => setTrialExhaustedFlag(true);
    const onPaymentCompleted = () => setTrialExhaustedFlag(false);

    window.addEventListener('tarot:site-config-updated', onConfigUpdated);
    window.addEventListener('tarot:trial-exhausted', onTrialExhausted);
    window.addEventListener('tarot:payment-completed', onPaymentCompleted);
    return () => {
      window.removeEventListener('tarot:site-config-updated', onConfigUpdated);
      window.removeEventListener('tarot:trial-exhausted', onTrialExhausted);
      window.removeEventListener('tarot:payment-completed', onPaymentCompleted);
    };
  }, []);

  const isTrialExhausted = Boolean(
    user && ((user.token_balance ?? 0) <= 0.25 || trialExhaustedFlag)
  );
  const showPaymentNav = !packageSelectorHidden || isTrialExhausted;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const navItems = [
    {
      id: 'chat' as View,
      label: t('navReading'),
      icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z',
    },
    {
      id: 'landing' as View,
      label: language === 'en' ? 'Home' : 'Trang Chủ',
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
    },
    {
      id: 'daily' as View,
      label: language === 'en' ? 'Daily Oracle' : 'Quẻ Ngày Mới',
      isDaily: true,
      icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z',
    },
    {
      id: 'history' as View,
      label: t('nav.history'),
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    ...(showPaymentNav
      ? [
          {
            id: 'payment' as View,
            label: !packageSelectorHidden
              ? t('navEnergy')
              : language === 'en'
              ? 'Bank Transfer Top-Up'
              : 'Nạp Chuyển Khoản',
            icon: 'M13 10V3L4 14h7v7l9-11h-7z',
          },
        ]
      : []),
    ...(user?.is_admin
      ? [
          {
            id: 'admin' as View,
            label: t('navAdmin'),
            icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
          },
        ]
      : []),
    {
      id: 'profile' as View,
      label: t('navProfile'),
      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
    },
  ];

  const handleSelectView = (view: View) => {
    onViewChange(view);
    onClose();
  };

  return (
    <>
      {/* Backdrop scrim when Drawer is open */}
      <div
        aria-hidden={!isOpen}
        onClick={onClose}
        className={`fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Slide-out Collapsible Drawer */}
      <aside
        role="dialog"
        aria-modal={isOpen}
        aria-label={language === 'en' ? 'Navigation menu' : 'Menu điều hướng'}
        className={`fixed inset-y-0 left-0 z-[80] w-[min(82vw,288px)] bg-[#faf7f0]/95 dark:bg-[#0d0d16]/95 backdrop-blur-2xl border-r border-black/10 dark:border-white/10 shadow-2xl flex flex-col h-[100dvh] pt-[max(env(safe-area-inset-top),0.5rem)] pb-[max(env(safe-area-inset-bottom),0.5rem)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-3 min-w-0">
              {siteConfig?.logo_url ? (
                <img
                  src={
                    siteConfig.logo_url.startsWith('/')
                      ? `${API_ROOT}${siteConfig.logo_url}`
                      : siteConfig.logo_url
                  }
                  alt="Logo"
                  className="w-9 h-9 object-contain rounded-full shadow-lg shadow-purple-500/20 shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl border border-[#d4af5a]/45 bg-[#141220] flex items-center justify-center text-[#d4af5a] shrink-0">
                  <BrandIconMark className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-bold text-[#1b1626] dark:text-[#f2ede4] leading-tight truncate">
                  {siteConfig?.site_title && !/tarot\s*talk/i.test(siteConfig.site_title)
                    ? siteConfig.site_title
                    : t('siteTitle')}
                </h2>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-[#574f66] dark:text-[#a59eb0]">
                  {language === 'en' ? 'Mystic Sanctuary' : 'Không Gian Huyền Bí'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={language === 'en' ? 'Close menu' : 'Đóng menu'}
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Theme & Language Controls */}
          <div className="mb-5 pb-4 border-b border-black/10 dark:border-white/10 flex justify-between items-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {language === 'en' ? 'Theme & Language' : 'Giao diện & Ngôn ngữ'}
            </span>
            <ThemeLanguageControls />
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectView(item.id)}
                className={`w-full min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  currentView === item.id
                    ? 'bg-amber-500/15 text-amber-700 dark:text-[#d4af5a] font-bold border border-amber-500/40'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  <span className="truncate text-sm">{item.label}</span>
                </div>
                {(item as any).isDaily && (
                  <span className="text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                    FREE
                  </span>
                )}
              </button>
            ))}

            <div className="pt-2 border-t border-black/10 dark:border-white/10 mt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPolicy?.('terms');
                }}
                className="w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-stone-600 hover:text-amber-700 dark:text-gray-400 dark:hover:text-[#d4af5a] hover:bg-black/5 dark:hover:bg-white/5 transition-all text-xs font-semibold cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{language === 'en' ? 'Policies & Legal' : 'Chính Sách & Pháp Lý'}</span>
              </button>
            </div>
          </nav>
        </div>

        {/* User Footer inside Drawer */}
        <div className="mt-auto p-4 border-t border-black/10 dark:border-white/10">
          {user ? (
            <div className="space-y-3">
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleSelectView('profile')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleSelectView('profile');
                }}
                className="flex items-center gap-3 p-2 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-all"
              >
                {user.picture_url && !imgError ? (
                  <img
                    src={user.picture_url}
                    alt={user.username}
                    className="w-10 h-10 rounded-full border border-amber-500/40 object-cover shrink-0"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="w-10 h-10 bg-amber-500/20 border border-amber-500/40 rounded-full flex items-center justify-center text-amber-700 dark:text-amber-300 font-bold shrink-0">
                    {(user.username || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100 truncate">
                    {user.full_name || user.username}
                  </p>
                  <p className="text-[10px] text-amber-700 dark:text-[#d4af5a] truncate uppercase tracking-widest font-bold">
                    {(user.token_balance ?? 0).toFixed(2)} {t('tokens')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full min-h-[44px] flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-xl transition-colors font-medium cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                {t('navLogout')}
              </button>
            </div>
          ) : (
            <div className="p-1 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{t('navLoginPrompt')}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpenAuth) onOpenAuth();
                  else onViewChange('profile');
                }}
                className="w-full min-h-[44px] bg-[#d4af5a] text-[#140f05] text-sm py-2 rounded-xl font-bold hover:opacity-90 transition-opacity shadow-lg cursor-pointer"
              >
                {t('navStartNow')}
              </button>
            </div>
          )}
          <div className="pt-2 text-center text-[10px] font-mono tracking-wider text-stone-400 dark:text-gray-500">
            Chatbot Tarot v{APP_VERSION}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
