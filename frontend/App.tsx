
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
import { PolicyTabId } from './utils/legalContent';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';

import { Toaster } from 'react-hot-toast';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Menu } from 'lucide-react';

import ErrorBoundary from './components/ErrorBoundary';

const LandingDemoView = React.lazy(() =>
  import('./components/landing/LandingDemoView').then((m) => ({ default: m.LandingDemoView }))
);

const AppContent: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash;
      if (hash === '#/chat' || hash === '#/reading') {
        return 'chat';
      }
      if (hash === '#/daily') {
        return 'daily';
      }
      if (
        hash === '#/landing' ||
        hash === '#/' ||
        new URLSearchParams(window.location.search).get('demo') === 'landing'
      ) {
        return 'landing';
      }
    }
    return (localStorage.getItem('tarot_active_view_v2') as View) || 'landing';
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

  const handleBackFromPolicy = () => {
    setCurrentView(user ? 'chat' : 'landing');
    if (window.location.hash.startsWith('#/policy')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  };

  const handleOpenPolicy = (tab: PolicyTabId = 'terms') => {
    setPolicyInitialTab(tab);
    setIsPolicyModalOpen(true);
  };

  // Deep linking: Listen to hash changes for standalone policy, reading, or landing routing
  useEffect(() => {
    const handleHashRoute = () => {
      const hash = window.location.hash;
      if (hash === '#/chat' || hash === '#/reading') {
        setCurrentView('chat');
        return;
      }
      if (hash === '#/daily') {
        setCurrentView('daily');
        return;
      }
      if (
        hash === '#/landing' ||
        hash === '#/' ||
        new URLSearchParams(window.location.search).get('demo') === 'landing'
      ) {
        setCurrentView('landing');
        return;
      }
      const match = hash.match(/^#\/policy\/(.+)$/);
      if (match) {
        const slug = match[1];
        const normalized = slug === 'refund' ? 'payment-policy' : slug;
        setSelectedPolicySlug(normalized);
        setCurrentView('policy');
      }
    };

    handleHashRoute();
    window.addEventListener('hashchange', handleHashRoute);
    return () => window.removeEventListener('hashchange', handleHashRoute);
  }, []);
  const { t } = useLanguage();
  const [siteConfig, setSiteConfig] = useState<{ 
    logo_url: string; 
    site_title: string;
    maintenance_banner_enabled?: boolean;
    maintenance_banner_text?: string;
  }>({
    logo_url: '',
    site_title: 'Tarot Talk',
    maintenance_banner_enabled: false,
    maintenance_banner_text: ''
  });

  const fetchSiteConfig = async () => {
    try {
      const config = await api.getSiteConfig();
      setSiteConfig(config);
      if (config.site_title) {
        document.title = config.site_title;
      }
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
        onViewChange={(view) => {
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
        }} 
        onLogout={handleLogout} 
        siteConfig={siteConfig}
        onOpenPolicy={handleNavigatePolicy}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Area (Full Viewport Height) */}
      <main className="flex-1 min-w-0 flex flex-col relative z-10 overflow-hidden bg-transparent">
        {/* Compact Drawer Trigger Bar when viewing sub-pages outside ChatView and LandingDemoView */}
        {currentView !== 'chat' && currentView !== 'landing' && (
          <div className="shrink-0 min-h-13 pt-[max(env(safe-area-inset-top),0.4rem)] pb-1.5 px-3 sm:px-6 border-b border-black/10 dark:border-white/10 bg-[#faf7f0]/90 dark:bg-[#0d0d16]/90 backdrop-blur-md flex items-center justify-between gap-2 z-30">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="min-w-[44px] min-h-[44px] rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 hover:border-amber-500/50 text-[#1e1435] dark:text-[#f2ede4] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="font-serif text-base sm:text-lg font-bold text-[#1e1435] dark:text-[#f2ede4] truncate">
                {siteConfig?.site_title || t('siteTitle')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.removeItem('tarot_current_reading');
                  sessionStorage.removeItem('cosmos_draft_state');
                } catch {
                  // ignore
                }
                window.dispatchEvent(new CustomEvent('tarot:new-reading'));
                setCurrentView('chat');
              }}
              className="min-h-[40px] px-3.5 rounded-full border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-[#d4af5a] text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors"
            >
              {t('navReading')}
            </button>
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
                    onNavigateView={setCurrentView}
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
                  onNavigateToHistory={() => setCurrentView('history')}
                  onOpenPolicy={handleNavigatePolicy}
                  onNavigateView={setCurrentView}
                  onActiveCardChange={setActiveBackdropCard}
                  onOpenDrawer={() => setIsDrawerOpen(true)}
                />
              )}
              {currentView === 'daily' && (
                <DailyCardView
                  onNavigateHome={() => setCurrentView('chat')}
                  userName={user?.full_name || user?.username}
                />
              )}
              {currentView === 'history' && (
                <HistoryView
                  tarotDeck={tarotDeck}
                  onNavigateToChat={() => setCurrentView('chat')}
                  siteConfig={siteConfig}
                />
              )}
              {currentView === 'payment' && (
                <PaymentView onBalanceUpdate={updateBalance} />
              )}
              {currentView === 'admin' && user?.is_admin && (
                <AdminView />
              )}
              {currentView === 'profile' && user && (
                <ProfileView user={user} onUpdateUser={setUser} />
              )}
              {currentView === 'policy' && (
                <PolicyPage
                  initialSlug={selectedPolicySlug}
                  onNavigateBack={handleBackFromPolicy}
                  onSelectPolicy={(slug) => setSelectedPolicySlug(slug)}
                />
              )}
            </>
          )}
        </ErrorBoundary>
      </main>

      <PolicyModal
        isOpen={isPolicyModalOpen}
        onClose={() => setIsPolicyModalOpen(false)}
        initialTab={policyInitialTab}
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
