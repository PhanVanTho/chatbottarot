
import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { User, View, ChatMessage, TarotCard } from './types';
import { api, API_ROOT } from './api';
import Sidebar from './components/Sidebar';
import ChatView from './components/ChatView';
import AmbientCardBackdrop from './components/common/AmbientCardBackdrop';
import HistoryView from './components/HistoryView';
import AuthView from './components/AuthView';
import PaymentView from './components/PaymentView';
import ProfileView from './components/ProfileView';
import AdminView from './components/AdminView';
import AuthModal from './components/AuthModal';
import PolicyModal from './components/legal/PolicyModal';
import PolicyPage from './components/legal/PolicyPage';
import { DailyCardView } from './components/DailyCardView';
import Footer from './components/Footer';
import ThemeLanguageControls from './components/ThemeLanguageControls';
import MobileBottomNav from './components/MobileBottomNav';
import { PolicyTabId } from './utils/legalContent';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';

import { Toaster } from 'react-hot-toast';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Menu, Home, Zap, User as UserIcon } from 'lucide-react';

import ErrorBoundary from './components/ErrorBoundary';

const LandingDemoView = React.lazy(() =>
  import('./components/landing/LandingDemoView').then((m) => ({ default: m.LandingDemoView }))
);

function parseHashRoute(hash: string, search: string): { view: View; policySlug?: string } | null {
  if (hash === '#/chat' || hash === '#/reading') return { view: 'chat' };
  if (hash === '#/daily') return { view: 'daily' };
  if (hash === '#/history') return { view: 'history' };
  if (hash === '#/payment') return { view: 'payment' };
  if (hash === '#/profile') return { view: 'profile' };
  if (hash === '#/admin') return { view: 'admin' };
  if (
    hash === '#/landing' ||
    hash === '#/' ||
    new URLSearchParams(search).get('demo') === 'landing'
  ) {
    return { view: 'landing' };
  }
  const match = hash.match(/^#\/policy\/(.+)$/);
  if (match) {
    const slug = match[1];
    return {
      view: 'policy',
      policySlug: slug === 'refund' ? 'payment-policy' : slug,
    };
  }
  return null;
}

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseHashRoute(window.location.hash, window.location.search);
      if (parsed) return parsed.view;
    }
    return 'landing';
  });
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [tarotDeck, setTarotDeck] = useState<any[]>([]);
  const [selectedPolicySlug, setSelectedPolicySlug] = useState<string>('terms');
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [policyInitialTab, setPolicyInitialTab] = useState<PolicyTabId>('terms');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeBackdropCard, setActiveBackdropCard] = useState<TarotCard | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleNavigatePolicy = (slug: string = 'terms') => {
    const normalized = slug === 'refund' ? 'payment-policy' : slug;
    setIsAuthModalOpen(false);
    setSelectedPolicySlug(normalized);
    setCurrentView('policy');
    window.location.hash = `#/policy/${normalized}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToView = useCallback((view: View) => {
    if (view === 'chat') {
      try {
        sessionStorage.removeItem('tarot_current_reading');
        sessionStorage.removeItem('cosmos_draft_state');
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent('tarot:new-reading'));
    }
    setCurrentView(view);
    if (view !== 'policy') {
      const nextHash = view === 'landing' ? '#/landing' : `#/${view}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackFromPolicy = () => {
    navigateToView('landing');
  };

  const handleNavigateContact = useCallback(() => {
    setIsPolicyModalOpen(false);
    navigateToView('landing');
    let attempts = 0;
    const tryScroll = () => {
      const target = document.getElementById('landing-contact');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (attempts < 20) {
        attempts += 1;
        window.setTimeout(tryScroll, 80);
      }
    };
    window.setTimeout(tryScroll, 80);
  }, [navigateToView]);

  const handleOpenPolicy = (tab: PolicyTabId = 'terms') => {
    setPolicyInitialTab(tab);
    setIsPolicyModalOpen(true);
  };

  // Deep linking & Browser Back/Forward sync
  useEffect(() => {
    const syncFromHash = (ignoreEmpty: boolean) => {
      const hash = window.location.hash;
      const parsed = parseHashRoute(hash, window.location.search);
      if (parsed) {
        if (parsed.view === 'policy' && parsed.policySlug) {
          setSelectedPolicySlug(parsed.policySlug);
        }
        setCurrentView(parsed.view);
        return;
      }
      if (!ignoreEmpty && (!hash || hash === '#')) {
        setCurrentView('landing');
      }
    };

    syncFromHash(true);
    const onHashChange = () => syncFromHash(false);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const { t, language } = useLanguage();
  const [siteConfig, setSiteConfig] = useState<{ 
    logo_url: string; 
    site_title: string;
    maintenance_banner_enabled?: boolean;
    maintenance_banner_text?: string;
  }>({
    logo_url: '',
    site_title: 'Chatbot Tarot',
    maintenance_banner_enabled: false,
    maintenance_banner_text: ''
  });

  const fetchSiteConfig = async () => {
    try {
      const config = await api.getSiteConfig();
      const normalizedTitle = config.site_title
        ? config.site_title.replace(/tarot\s*talk/gi, 'Chatbot Tarot')
        : 'Chatbot Tarot';
      setSiteConfig({ ...config, site_title: normalizedTitle });
      document.title = normalizedTitle;
    } catch (err) {
      console.error('Failed to fetch site config', err);
    }
  };

  // Lưu view khi thay đổi & reset backdrop ngoài màn hình Trải Bài / Landing
  useEffect(() => {
    localStorage.setItem('tarot_active_view_v2', currentView);
    if (currentView !== 'chat' && currentView !== 'landing') {
      setActiveBackdropCard(null);
    }
  }, [currentView]);

  useEffect(() => {
    fetchSiteConfig();
    api.getTarotDeck().then((res) => {
      if (res.cards) setTarotDeck(res.cards);
    }).catch((err) => console.error('Failed to pre-fetch deck', err));

    // Native Status Bar & Navigation styling
    if (Capacitor.isNativePlatform()) {
      if (Capacitor.getPlatform() === 'android') {
        document.documentElement.classList.add('is-native-android');
      }
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#0a0a0f' }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (siteConfig.logo_url) {
      const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (link) {
        let finalUrl = siteConfig.logo_url;
        if (finalUrl.startsWith('/')) {
          finalUrl = `${API_ROOT}${finalUrl}`;
        }
        link.href = finalUrl;
        if (!finalUrl.endsWith('.svg')) {
           link.removeAttribute('type');
        }
      }
    }
  }, [siteConfig]);

  const fetchUser = useCallback(async () => {
    try {
      const userData = await api.checkAuth();
      setUser(userData);
    } catch (error) {
      console.error('Auth check failed', error);
      setUser(null);
      localStorage.removeItem('access_token');
      localStorage.removeItem('tarot_token');
      setCurrentView((prev) =>
        prev === 'history' || prev === 'payment' || prev === 'profile' || prev === 'admin'
          ? 'landing'
          : prev
      );
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    // Exchange one-time oauth_code from Google OAuth callback (never read raw JWT from URL)
    const params = new URLSearchParams(window.location.search);
    const oauthCode = params.get('oauth_code');

    if (oauthCode) {
      window.history.replaceState({}, document.title, window.location.pathname);
      api.exchangeGoogleCode(oauthCode)
        .then((res) => {
          localStorage.setItem('access_token', res.access_token);
          localStorage.setItem('tarot_token', res.access_token);
          setUser(res.user);
        })
        .catch((error) => {
          console.error('Google OAuth code exchange failed', error);
          setUser(null);
        })
        .finally(() => {
          setIsAuthLoading(false);
        });
    } else {
      if (params.has('token')) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
      const token = localStorage.getItem('access_token') || localStorage.getItem('tarot_token');
      if (token) {
        fetchUser();
      } else {
        setCurrentView((prev) =>
          prev === 'history' || prev === 'payment' || prev === 'profile' || prev === 'admin'
            ? 'landing'
            : prev
        );
        setIsAuthLoading(false);
      }
    }
  }, [fetchUser]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('tarot_token');
    sessionStorage.removeItem('tarot_current_reading');
    setUser(null);
    setActiveBackdropCard(null);
    setCurrentView('landing');
  };

  const handleLoginSuccess = (userData: User, token: string) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('tarot_token', token);
    setUser(userData);
    setIsAuthModalOpen(false);
    if (currentView !== 'daily' && currentView !== 'policy') {
      setCurrentView('chat');
    }
  };

  const updateBalance = (newBalance: number) => {
    if (user) {
      setUser({ ...user, token_balance: newBalance });
    }
  };

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-[100dvh] bg-[#f8f6f0] dark:bg-[#0a0a0f] transition-colors duration-300">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-6 shadow-[0_0_15px_rgba(168,85,247,0.5)]"></div>
          <p className="text-purple-600 dark:text-purple-300 font-medium italic animate-pulse">{t('connectingStars')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] ambient-mesh-bg text-[#1e1435] dark:text-gray-100 overflow-hidden transition-colors duration-300 relative">
      <AmbientCardBackdrop
        activeCard={currentView === 'chat' || currentView === 'landing' ? activeBackdropCard : null}
        isRevealed={(currentView === 'chat' || currentView === 'landing') && Boolean(activeBackdropCard)}
        variant={currentView === 'landing' ? 'landing' : 'reading'}
      />
      <Toaster position="top-right" />
      {/* Sidebar - Collapsible Off-Canvas Drawer */}
      <Sidebar 
        user={user} 
        currentView={currentView} 
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onViewChange={navigateToView}
        onLogout={handleLogout}
        siteConfig={siteConfig}
        onOpenPolicy={handleNavigatePolicy}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Area (Full Viewport Height) */}
      <main className="flex-1 min-w-0 flex flex-col relative z-10 overflow-hidden bg-transparent">
        {/* Compact Drawer Trigger & Quick Nav Bar on Sub-Pages */}
        {currentView !== 'chat' && currentView !== 'landing' && currentView !== 'policy' && (
          <div className="shrink-0 min-h-14 pt-[max(env(safe-area-inset-top),0.45rem)] pb-2 px-3 sm:px-6 border-b border-[#e2d6bc] dark:border-white/10 bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 backdrop-blur-md flex items-center justify-between gap-2 z-30">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label={language === 'en' ? 'Open navigation menu' : 'Mở thanh điều hướng'}
                className="min-w-[44px] min-h-[44px] rounded-xl border border-[#e2d6bc] dark:border-white/10 bg-black/[0.04] dark:bg-white/5 hover:border-[#b45309]/50 dark:hover:border-[#d4af5a]/50 text-[#1e1435] dark:text-[#f2ede4] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => navigateToView('landing')}
                aria-label={language === 'en' ? 'Back to Home' : 'Trang Chủ'}
                title={language === 'en' ? 'Home' : 'Trang Chủ'}
                className="min-w-[44px] min-h-[44px] rounded-xl border border-[#e2d6bc] dark:border-white/10 bg-black/[0.04] dark:bg-white/5 hover:border-[#b45309]/50 dark:hover:border-[#d4af5a]/50 text-[#b45309] dark:text-[#d4af5a] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <Home className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateToView('landing')}
                className="hidden sm:inline-flex min-h-[40px] px-1.5 items-center rounded-xl font-serif text-base sm:text-lg font-bold text-[#1e1435] dark:text-[#f2ede4] hover:text-[#b45309] dark:hover:text-[#d4af5a] transition-colors truncate cursor-pointer text-left"
              >
                {siteConfig?.site_title || t('siteTitle')}
              </button>
            </div>

            {/* PC Desktop 1-Click Service Tabs */}
            <nav
              aria-label={language === 'en' ? 'Quick navigation' : 'Chuyển trang nhanh'}
              className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-black/[0.04] dark:bg-white/[0.04] border border-[#e2d6bc]/80 dark:border-white/10"
            >
              {[
                { id: 'chat' as View, label: t('navReading') },
                { id: 'daily' as View, label: language === 'en' ? 'Daily Oracle' : 'Quẻ Ngày' },
                { id: 'history' as View, label: t('nav.history') },
                { id: 'payment' as View, label: t('navEnergy') },
                { id: 'profile' as View, label: t('navProfile') },
                ...(user?.is_admin ? [{ id: 'admin' as View, label: t('navAdmin') }] : []),
              ].map((tab) => {
                const isActive = currentView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateToView(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] shadow-sm'
                        : 'text-[#5e5374] dark:text-[#b4adc2] hover:text-[#1e1435] dark:hover:text-[#f2ede4] hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {user && (
                <button
                  type="button"
                  onClick={() => navigateToView('payment')}
                  title={language === 'en' ? 'Top up Tokens' : 'Nạp thêm Token'}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-xl border border-[#b45309]/35 dark:border-[#d4af5a]/35 bg-[#b45309]/10 dark:bg-[#d4af5a]/10 hover:bg-[#b45309]/20 dark:hover:bg-[#d4af5a]/20 text-[#b45309] dark:text-[#d4af5a] text-xs font-bold transition-colors cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span className="tabular-nums">{(user.token_balance ?? 0).toFixed(2)}</span>
                </button>
              )}

              {user && (
                <button
                  type="button"
                  onClick={() => navigateToView('profile')}
                  aria-label={t('navProfile')}
                  title={t('navProfile')}
                  className={`lg:hidden min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                    currentView === 'profile'
                      ? 'border-[#b45309] dark:border-[#d4af5a] bg-[#b45309]/15 dark:bg-[#d4af5a]/15 text-[#b45309] dark:text-[#d4af5a]'
                      : 'border-[#e2d6bc] dark:border-white/10 bg-black/[0.04] dark:bg-white/5 text-[#1e1435] dark:text-[#f2ede4]'
                  }`}
                >
                  <UserIcon className="w-4 h-4" />
                </button>
              )}

              <ThemeLanguageControls compact />

              <button
                type="button"
                onClick={() => navigateToView('chat')}
                className="hidden sm:inline-flex lg:hidden min-h-[40px] px-3.5 rounded-full border border-[#b45309]/40 dark:border-[#d4af5a]/40 bg-[#b45309]/10 dark:bg-[#d4af5a]/10 hover:bg-[#b45309]/20 dark:hover:bg-[#d4af5a]/20 text-[#b45309] dark:text-[#d4af5a] text-xs font-semibold cursor-pointer whitespace-nowrap items-center transition-colors"
              >
                {t('navReading')}
              </button>
            </div>
          </div>
        )}
        {/* Maintenance Announcement Banner */}
        {siteConfig.maintenance_banner_enabled && siteConfig.maintenance_banner_text && (
          <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-lg z-30 shrink-0 border-b border-amber-500/40">
            <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
            <span>{siteConfig.maintenance_banner_text}</span>
          </div>
        )}

        <ErrorBoundary>
          {!user && currentView !== 'chat' && currentView !== 'policy' && currentView !== 'daily' && currentView !== 'landing' ? (
             <AuthView onSuccess={handleLoginSuccess} onOpenPolicy={handleNavigatePolicy} />
          ) : (
            <>
              {currentView === 'landing' && (
                <Suspense
                  fallback={
                    <div className="flex-1 flex items-center justify-center bg-transparent">
                      <div className="w-10 h-10 border-2 border-[#d4af5a] border-t-transparent rounded-full animate-spin" />
                    </div>
                  }
                >
                  <LandingDemoView
                    user={user}
                    siteConfig={siteConfig}
                    onNavigateView={navigateToView}
                    onOpenDrawer={() => setIsDrawerOpen(true)}
                    onOpenAuth={() => setIsAuthModalOpen(true)}
                    onOpenPolicy={handleNavigatePolicy}
                    onActiveCardChange={setActiveBackdropCard}
                  />
                </Suspense>
              )}
              {currentView === 'chat' && (
                <ChatView 
                  user={user} 
                  onAuthRequired={() => setIsAuthModalOpen(true)} 
                  onBalanceUpdate={updateBalance}
                  siteConfig={siteConfig}
                  onNavigateToHistory={() => navigateToView('history')}
                  onOpenPolicy={handleNavigatePolicy}
                  onNavigateView={navigateToView}
                  onActiveCardChange={setActiveBackdropCard}
                  onOpenDrawer={() => setIsDrawerOpen(true)}
                />
              )}
              {currentView === 'daily' && (
                <DailyCardView
                  onNavigateHome={() => navigateToView('chat')}
                  userName={user?.full_name || user?.username}
                />
              )}
              {currentView === 'history' && (
                <HistoryView
                  tarotDeck={tarotDeck}
                  onNavigateToChat={() => navigateToView('chat')}
                  siteConfig={siteConfig}
                />
              )}
              {currentView === 'payment' && (
                <PaymentView
                  onBalanceUpdate={updateBalance}
                  currentBalance={user?.token_balance ?? 0}
                  onOpenPolicy={handleNavigatePolicy}
                />
              )}
              {currentView === 'admin' && user?.is_admin && (
                <AdminView />
              )}
              {currentView === 'profile' && user && (
                <ProfileView
                  user={user}
                  onUpdateUser={setUser}
                  onOpenPolicy={handleNavigatePolicy}
                  onNavigateView={navigateToView}
                  onNavigateContact={handleNavigateContact}
                />
              )}
              {currentView === 'policy' && (
                <PolicyPage
                  initialSlug={selectedPolicySlug}
                  onNavigateBack={handleBackFromPolicy}
                  onSelectPolicy={(slug) => setSelectedPolicySlug(slug)}
                  onOpenDrawer={() => setIsDrawerOpen(true)}
                  onNavigateView={navigateToView}
                  onNavigateContact={handleNavigateContact}
                  onOpenAuth={() => setIsAuthModalOpen(true)}
                  isLoggedIn={Boolean(user)}
                />
              )}
            </>
          )}
        </ErrorBoundary>

        {currentView !== 'chat' && (
          <MobileBottomNav
            currentView={currentView}
            onNavigateView={navigateToView}
          />
        )}
      </main>

      <PolicyModal
        isOpen={isPolicyModalOpen}
        onClose={() => setIsPolicyModalOpen(false)}
        initialTab={policyInitialTab}
        onOpenFullPolicy={handleNavigatePolicy}
      />

      {isAuthModalOpen && (
        <AuthModal
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleLoginSuccess}
          onOpenPolicy={handleNavigatePolicy}
        />
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
