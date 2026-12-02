import React, { useReducer, useEffect, useRef, useState, useCallback } from 'react';
import { api, API_ROOT } from '../../api';
import { TarotCard, User } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { soundManager } from '../../utils/soundManager';
import {
  triggerCardSelectHaptic,
  triggerCardHoverHaptic,
  triggerSpreadCompleteHaptic,
} from '../../utils/haptics';
import {
  createInitialRitualState,
  ritualReducer,
  shuffleDeckArray,
  pickRandomRemainingIndices,
  SPREAD_POSITIONS_VI,
  SPREAD_POSITIONS_EN,
  SpreadSlotIndex,
} from '../../utils/cosmos/ritualMachine';
import { useCosmosLayout, CosmosRenderMode } from './useCosmosLayout';
import { useOrbitControls } from './useOrbitControls';
import CosmosSphere from './CosmosSphere';
import StarfieldCanvas from './StarfieldCanvas';
import RitualShuffle from './RitualShuffle';
import DomeCollapseTrio from './DomeCollapseTrio';
import PedestalDock from './PedestalDock';
import Mystic3DLoadingState from '../chat/Mystic3DLoadingState';
import {
  Pause,
  Play,
  SlidersHorizontal,
  RotateCcw,
  Layers,
  Orbit,
  Menu,
  Home,
  Sparkles,
  Sun,
  Moon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { validateQuestionInput } from '../../utils/questionGuard';
import './cosmos.css';

export interface CosmosReadingProps {
  user?: User | null;
  siteConfig?: { logo_url: string; site_title: string };
  onSubmit: (
    cards: string[],
    field: string,
    context: string,
    customKeyType?: 'gemini' | 'openai' | 'deepseek',
    customApiKey?: string,
    language?: 'vi' | 'en'
  ) => void;
  isLoading: boolean;
  isLoggedIn: boolean;
  onAuthRequired: () => void;
  onActiveCardChange?: (card: TarotCard | null) => void;
  onOpenDrawer?: () => void;
  onNavigateHome?: () => void;
  onNavigatePayment?: () => void;
}

export const CosmosReading: React.FC<CosmosReadingProps> = ({
  user,
  siteConfig,
  onSubmit,
  isLoading,
  isLoggedIn,
  onActiveCardChange,
  onOpenDrawer,
  onNavigateHome,
  onNavigatePayment,
}) => {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const layout = useCosmosLayout();

  const [state, dispatch] = useReducer(
    ritualReducer<TarotCard>,
    undefined,
    () => createInitialRitualState<TarotCard>([], 'sphere')
  );

  const [renderMode, setRenderMode] = useState<CosmosRenderMode>(() =>
    layout.isLowEndDevice ? 'ribbon' : 'sphere'
  );
  const [orbitMenuOpen, setOrbitMenuOpen] = useState(false);
  const [landedSlot, setLandedSlot] = useState(-1);
  const [shuffleBeat, setShuffleBeat] = useState(0);
  const [holdMode, setHoldMode] = useState(false);
  const [showByokPanel, setShowByokPanel] = useState(false);
  const [isSoundActive, setIsSoundActive] = useState<boolean>(() => !soundManager.getMuted());
  const [deckError, setDeckError] = useState(false);

  const [keyMode, setKeyMode] = useState<'system' | 'custom'>('system');
  const [customProvider, setCustomProvider] = useState<'gemini' | 'openai' | 'deepseek'>(() => {
    return (localStorage.getItem('tarot_byok_provider') as 'gemini' | 'openai' | 'deepseek') || 'gemini';
  });
  const [customApiKey, setCustomApiKey] = useState(() => {
    try {
      localStorage.removeItem('tarot_byok_key');
    } catch {
      // ignore
    }
    return sessionStorage.getItem('tarot_byok_key') || '';
  });

  const dockContainerRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const shuffleTimerRef = useRef<number>(0);
  const holdTimerRef = useRef<number>(0);
  const collapseTimerRef = useRef<number>(0);
  const holdActiveRef = useRef<boolean>(false);
  const holdTriggeredRef = useRef<boolean>(false);
  const shuffleCountRef = useRef<number>(0);
  const pickedCountRef = useRef<number>(0);

  pickedCountRef.current = state.pickedIndices.length;

  const BACK_IMAGE = `${API_ROOT}/tarot/mat_sau.png`;

  // Sync active backdrop card reliably whenever revealed/active slot changes
  useEffect(() => {
    if (
      state.activeSlot !== null &&
      state.revealedSlots[state.activeSlot] &&
      state.pickedIndices[state.activeSlot] !== undefined
    ) {
      const card = state.deck[state.pickedIndices[state.activeSlot]] || null;
      onActiveCardChange?.(card);
    } else if (state.pickedIndices.length === 0) {
      onActiveCardChange?.(null);
    }
  }, [state.activeSlot, state.revealedSlots, state.pickedIndices, state.deck, onActiveCardChange]);

  // Prefill question from Landing Page handoff
  useEffect(() => {
    try {
      const prefill = sessionStorage.getItem('tarot_prefill_question');
      if (prefill) {
        dispatch({ type: 'SET_CONTEXT', context: prefill });
        sessionStorage.removeItem('tarot_prefill_question');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Restore picked/revealed draft if user returned from login page reload
  useEffect(() => {
    try {
      const savedDraft = sessionStorage.getItem('cosmos_draft_state');
      if (savedDraft && state.deck.length > 0 && state.pickedIndices.length === 0) {
        const parsed = JSON.parse(savedDraft);
        if (Array.isArray(parsed.pickedNames) && parsed.pickedNames.length === 3) {
          const matchedIndices = parsed.pickedNames
            .map((name: string) => state.deck.findIndex((c) => c.name === name))
            .filter((idx: number) => idx >= 0);
          if (matchedIndices.length === 3) {
            dispatch({ type: 'QUICK_PICK_3', indices: matchedIndices });
            dispatch({ type: 'REVEAL_ALL' });
            if (parsed.selectedField) dispatch({ type: 'SET_FIELD', field: parsed.selectedField });
            if (parsed.context) dispatch({ type: 'SET_CONTEXT', context: parsed.context });
          }
        }
        sessionStorage.removeItem('cosmos_draft_state');
      }
    } catch {
      // ignore storage errors
    }
  }, [state.deck, state.pickedIndices.length]);

  const loadDeck = useCallback(async () => {
    setDeckError(false);
    try {
      const res = await api.getTarotDeck();
      if (Array.isArray(res.cards) && res.cards.length > 0) {
        dispatch({ type: 'SET_DECK', deck: shuffleDeckArray(res.cards) });
      } else {
        setDeckError(true);
      }
    } catch (err) {
      console.error('CosmosReading: Failed to fetch Tarot deck', err);
      setDeckError(true);
    }
  }, []);

  useEffect(() => {
    const preloadBack = new Image();
    preloadBack.src = BACK_IMAGE;
    loadDeck();
  }, [BACK_IMAGE, loadDeck]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOrbitMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOrbitMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    return () => {
      window.clearInterval(shuffleTimerRef.current);
      window.clearTimeout(holdTimerRef.current);
      window.clearTimeout(collapseTimerRef.current);
    };
  }, []);

  const handleLowFps = useCallback(() => {
    setRenderMode((prev) => (prev === 'sphere' ? 'ribbon' : prev));
  }, []);

  const isShuffling =
    state.phase === 'gather' || state.phase === 'cutInterleave' || state.phase === 'redeal';

  const orbitEnabled =
    renderMode === 'sphere' && state.phase === 'sphere' && !isLoading && state.deck.length > 0;

  const orbit = useOrbitControls({
    enabled: orbitEnabled,
    sphereRadius: layout.sphereRadius,
    deviceClass: layout.deviceClass,
    prefersReducedMotion: layout.prefersReducedMotion,
    geometry: layout.geometry,
    onLowFpsDetected: handleLowFps,
  });

  const flyCardToPedestal = useCallback(
    (fromRect: DOMRect | null, slotIdx: number, onDone?: () => void) => {
      const targetEl = dockContainerRef.current?.querySelector(
        `[data-cosmos-pedestal="${slotIdx}"]`
      ) as HTMLElement | null;

      if (!fromRect || !targetEl || layout.prefersReducedMotion) {
        onDone?.();
        return;
      }

      const toRect = targetEl.getBoundingClientRect();
      const proxy = document.createElement('div');
      proxy.className = 'cosmos-flying-proxy';
      proxy.style.left = `${fromRect.left}px`;
      proxy.style.top = `${fromRect.top}px`;
      proxy.style.width = `${fromRect.width}px`;
      proxy.style.height = `${fromRect.height}px`;
      proxy.style.transform = 'scale(1.16) rotateZ(-4deg)';

      const img = document.createElement('img');
      img.src = BACK_IMAGE;
      img.alt = '';
      img.className = 'w-full h-full object-cover block';
      proxy.appendChild(img);
      document.body.appendChild(proxy);

      proxy.getBoundingClientRect();
      requestAnimationFrame(() => {
        proxy.style.left = `${toRect.left}px`;
        proxy.style.top = `${toRect.top}px`;
        proxy.style.width = `${toRect.width}px`;
        proxy.style.height = `${toRect.height}px`;
        proxy.style.transform = 'scale(1) rotateZ(0deg)';
      });

      window.setTimeout(() => {
        proxy.style.opacity = '0';
        onDone?.();
        window.setTimeout(() => proxy.remove(), 220);
      }, 460);
    },
    [BACK_IMAGE, layout.prefersReducedMotion]
  );

  // Instant dispatch on click so fast 1-2-3 picks never race or get lost; flight runs visually in parallel
  const handlePickCard = useCallback(
    (cardIdx: number, sourceRect: DOMRect) => {
      if (state.phase !== 'sphere') return;
      if (pickedCountRef.current >= 3 || state.pickedIndices.includes(cardIdx)) return;

      const targetSlot = pickedCountRef.current;
      pickedCountRef.current = targetSlot + 1;

      dispatch({ type: 'PICK_CARD', cardIndex: cardIdx });
      soundManager.playCardFlip();
      triggerCardSelectHaptic();

      flyCardToPedestal(sourceRect, targetSlot, () => {
        setLandedSlot(targetSlot);
        window.setTimeout(() => setLandedSlot(-1), 420);

        if (targetSlot === 2) {
          triggerSpreadCompleteHaptic();
          window.clearTimeout(collapseTimerRef.current);
          collapseTimerRef.current = window.setTimeout(() => {
            dispatch({ type: 'ENTER_COLLAPSE' });
          }, 180);
        }
      });
    },
    [state.phase, state.pickedIndices, flyCardToPedestal]
  );

  const finishShuffleRedeal = useCallback(() => {
    window.clearInterval(shuffleTimerRef.current);
    shuffleTimerRef.current = 0;
    holdActiveRef.current = false;
    setHoldMode(false);
    setShuffleBeat(0);

    dispatch({ type: 'ENTER_REDEAL' });
    orbit.nudgeVelocity(orbit.direction * 2.4, 0);

    window.setTimeout(() => {
      dispatch({
        type: 'FINISH_SHUFFLE',
        shuffledDeck: shuffleDeckArray(state.deck),
      });
    }, 120);
  }, [orbit, state.deck]);

  const startShuffleRitual = useCallback(
    (isHold = false) => {
      if (isShuffling || state.deck.length === 0) return;
      window.clearInterval(shuffleTimerRef.current);
      window.clearTimeout(collapseTimerRef.current);
      shuffleTimerRef.current = 0;
      shuffleCountRef.current = 0;
      holdActiveRef.current = isHold;
      setHoldMode(isHold);
      setShuffleBeat(0);

      soundManager.playShuffle();
      triggerCardSelectHaptic();
      onActiveCardChange?.(null);
      dispatch({ type: 'START_SHUFFLE' });

      if (layout.prefersReducedMotion) {
        dispatch({
          type: 'FINISH_SHUFFLE',
          shuffledDeck: shuffleDeckArray(state.deck),
        });
        return;
      }

      orbit.nudgeVelocity(orbit.direction * 3.0, 0);
      const minTargetBeats = isHold ? 4 : 6;

      window.setTimeout(() => {
        dispatch({ type: 'ENTER_CUT_INTERLEAVE' });
        shuffleCountRef.current = 1;
        setShuffleBeat(1);

        shuffleTimerRef.current = window.setInterval(() => {
          shuffleCountRef.current += 1;
          setShuffleBeat(shuffleCountRef.current);

          if (!holdActiveRef.current && shuffleCountRef.current >= minTargetBeats) {
            window.clearInterval(shuffleTimerRef.current);
            shuffleTimerRef.current = 0;
            window.setTimeout(finishShuffleRedeal, 200);
          }
        }, 220);
      }, 240);
    },
    [isShuffling, layout.prefersReducedMotion, onActiveCardChange, orbit, state.deck, finishShuffleRedeal]
  );

  const handleShuffleHoldStart = useCallback(() => {
    if (isShuffling) return;
    holdTriggeredRef.current = false;
    holdTimerRef.current = window.setTimeout(() => {
      holdTriggeredRef.current = true;
      startShuffleRitual(true);
    }, 220);
  }, [isShuffling, startShuffleRitual]);

  const handleShuffleHoldEnd = useCallback(() => {
    window.clearTimeout(holdTimerRef.current);
    if (holdActiveRef.current && isShuffling) {
      holdActiveRef.current = false;
      if (shuffleCountRef.current >= 2) {
        finishShuffleRedeal();
      }
    }
  }, [isShuffling, finishShuffleRedeal]);

  const handleShuffleTap = useCallback(() => {
    if (holdTriggeredRef.current || isShuffling) return;
    startShuffleRitual(false);
  }, [isShuffling, startShuffleRitual]);

  const handleActivateSlot = useCallback(
    (slot: SpreadSlotIndex) => {
      const cardIdx = state.pickedIndices[slot];
      if (cardIdx === undefined || !state.deck[cardIdx]) return;

      if (!state.revealedSlots[slot]) {
        triggerCardSelectHaptic();
        soundManager.playCardFlip();
        const willComplete =
          state.revealedSlots.filter((r, i) => r || i === slot).length === 3;
        if (willComplete) {
          triggerSpreadCompleteHaptic();
          window.setTimeout(() => soundManager.playMysticSuccess(), 250);
        }
      } else {
        triggerCardHoverHaptic();
      }

      dispatch({ type: 'ACTIVATE_SLOT', slot });
    },
    [state.pickedIndices, state.deck, state.revealedSlots]
  );

  const submitReading = useCallback(() => {
    const validation = validateQuestionInput(state.context, language);
    if (!validation.valid) {
      toast.error(validation.message || 'Câu hỏi không hợp lệ.');
      return;
    }

    const finalContext =
      state.context.trim() ||
      (language === 'en'
        ? 'No specific context provided.'
        : 'Chưa cung cấp bối cảnh cụ thể.');

    const selectedNames = state.pickedIndices
      .map((idx) => state.deck[idx]?.name)
      .filter(Boolean) as string[];

    if (selectedNames.length < 3) return;

    if (!isLoggedIn) {
      try {
        sessionStorage.setItem(
          'cosmos_draft_state',
          JSON.stringify({
            pickedNames: selectedNames,
            selectedField: state.selectedField,
            context: finalContext,
          })
        );
      } catch {
        // ignore storage errors
      }
    }

    if (keyMode === 'custom') {
      if (!customApiKey.trim()) {
        toast.error(
          language === 'en'
            ? 'Please enter your personal API Key!'
            : 'Vui lòng nhập API Key cá nhân của bạn!'
        );
        setShowByokPanel(true);
        return;
      }
      onSubmit(
        selectedNames,
        state.selectedField,
        finalContext,
        customProvider,
        customApiKey.trim(),
        language
      );
    } else {
      onSubmit(selectedNames, state.selectedField, finalContext, undefined, undefined, language);
    }
  }, [
    state.pickedIndices,
    state.deck,
    state.context,
    state.selectedField,
    language,
    keyMode,
    customApiKey,
    customProvider,
    isLoggedIn,
    onSubmit,
  ]);

  // Unified primary CTA handler:
  // <3 cards -> Quick Pick remaining cards into 3 slots + enter collapse
  // 3 cards, <3 revealed -> Reveal all 3 cards + highlight final card backdrop
  // 3 cards all revealed -> Submit to AI Reading
  const handleMainActionClick = useCallback(() => {
    if (isShuffling || state.deck.length < 3) return;

    const validation = validateQuestionInput(state.context, language);
    if (!validation.valid) {
      toast.error(validation.message || 'Câu hỏi không hợp lệ.');
      return;
    }

    if (state.pickedIndices.length < 3) {
      const toPick = pickRandomRemainingIndices(state.deck.length, state.pickedIndices, 3);
      if (toPick.length === 0) return;

      soundManager.playCardFlip();
      triggerSpreadCompleteHaptic();
      dispatch({ type: 'QUICK_PICK_3', indices: toPick });
      setLandedSlot(2);
      window.setTimeout(() => setLandedSlot(-1), 420);
      return;
    }

    const revealedCount = state.revealedSlots.filter(Boolean).length;
    if (revealedCount < 3) {
      soundManager.playCardFlip();
      triggerSpreadCompleteHaptic();
      dispatch({ type: 'REVEAL_ALL' });
      window.setTimeout(() => soundManager.playMysticSuccess(), 250);
      return;
    }

    submitReading();
  }, [isShuffling, state.deck.length, state.pickedIndices, state.revealedSlots, state.context, language, submitReading]);

  if (isLoading) {
    const activeNames = state.pickedIndices.map(
      (idx) => state.deck[idx]?.name || `Card ${idx + 1}`
    );
    return (
      <Mystic3DLoadingState
        cardNames={activeNames}
        field={state.selectedField}
        language={language}
      />
    );
  }

  const positions = language === 'en' ? SPREAD_POSITIONS_EN : SPREAD_POSITIONS_VI;
  const activeCard =
    state.activeSlot !== null &&
    state.revealedSlots[state.activeSlot] &&
    state.pickedIndices[state.activeSlot] !== undefined
      ? state.deck[state.pickedIndices[state.activeSlot]]
      : null;

  const brandName = (siteConfig?.site_title || 'Tarot Talk').split(/[-–—]/)[0].trim();

  const skyTitle = activeCard
    ? activeCard.name
    : isShuffling
    ? holdMode
      ? language === 'en'
        ? 'Channeling Intuition Into Deck'
        : 'Đang Truyền Trực Giác Vào Bộ Bài'
      : language === 'en'
      ? 'Gathering & Interlacing 78 Cards'
      : 'Đang Tụ & Chẻ 78 Lá Bài'
    : state.phase === 'collapse'
    ? language === 'en'
      ? 'Three Cards Aligned'
      : '3 Lá Bài Đã An Vị'
    : language === 'en'
    ? '78-Card Celestial Sphere'
    : 'Vòm Cầu 78 Lá Bài Tarot';

  const skySubtitle =
    activeCard && state.activeSlot !== null
      ? `${positions[state.activeSlot]} (${activeCard.arcana}, ${activeCard.suit})`
      : isShuffling
      ? holdMode
        ? language === 'en'
          ? 'Hold to continue shuffling, release to spread.'
          : 'Giữ nút để tiếp tục chẻ bài, buông tay để khai mở vòm cầu.'
        : language === 'en'
        ? 'Triple-cutting and arranging 5 celestial latitude rings.'
        : 'Đang cắt xấp bài 3 nhịp và tái trải lại 5 vành vĩ độ.'
      : state.phase === 'collapse'
      ? language === 'en'
        ? 'Tap each card to flip and shift the sacred backdrop.'
        : 'Chạm từng lá ở giữa để lật mở & đổi nền năng lượng.'
      : language === 'en'
      ? 'Drag or swipe to explore, tap any card to draw 3.'
      : 'Kéo hoặc vuốt để ngắm vòm cầu, chạm chọn 3 lá bài bất kỳ.';

  const isLightTheme = theme === 'light';

  return (
    <div
      data-testid="cosmos-reading-stage"
      className="cosmos-root relative w-full h-[100dvh] overflow-hidden select-none"
    >
      {/* Synced Celestial Starfield */}
      <StarfieldCanvas
        enabled={!isLoading && state.phase !== 'collapse'}
        prefersReducedMotion={layout.prefersReducedMotion}
        getRotation={orbit.getRotation}
      />

      {/* Top & Bottom Edge Atmospheric Vignettes to prevent 3D cards colliding with HUD text */}
      <div
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-28 z-[15] pointer-events-none transition-colors duration-300"
        style={{
          background: isLightTheme
            ? 'linear-gradient(180deg, rgba(246, 241, 231, 0.94) 0%, rgba(246, 241, 231, 0.56) 58%, transparent 100%)'
            : 'linear-gradient(180deg, rgba(8, 9, 15, 0.92) 0%, rgba(8, 9, 15, 0.52) 58%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="fixed bottom-0 inset-x-0 h-36 sm:h-28 z-[15] pointer-events-none transition-colors duration-300"
        style={{
          background: isLightTheme
            ? 'linear-gradient(0deg, rgba(246, 241, 231, 0.96) 0%, rgba(246, 241, 231, 0.55) 60%, transparent 100%)'
            : 'linear-gradient(0deg, rgba(8, 9, 15, 0.94) 0%, rgba(8, 9, 15, 0.54) 60%, transparent 100%)',
        }}
      />

      {/* Top-Left Floating Drawer Trigger + Home Icon + Sigil Brand */}
      <div className="fixed top-[max(env(safe-area-inset-top),0.75rem)] left-3 sm:left-5 z-30 flex items-center gap-2">
        {onOpenDrawer && (
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label={language === 'en' ? 'Open navigation menu' : 'Mở thanh điều hướng'}
            className="min-w-[44px] min-h-[44px] rounded-full border border-[var(--cosmos-line-accent)] bg-[var(--cosmos-glass-strong)] backdrop-blur-xl text-[var(--cosmos-accent)] hover:bg-[rgba(212,175,90,0.16)] flex items-center justify-center cursor-pointer transition-colors shadow-lg"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {onNavigateHome && (
          <button
            type="button"
            onClick={onNavigateHome}
            aria-label={language === 'en' ? 'Back to Home' : 'Quay về Trang Chủ'}
            title={language === 'en' ? 'Home' : 'Trang Chủ'}
            className="min-w-[44px] min-h-[44px] rounded-full border border-[var(--cosmos-line)] bg-[var(--cosmos-glass-strong)] backdrop-blur-xl text-[var(--cosmos-ink)] hover:border-[var(--cosmos-line-accent)] hover:text-[var(--cosmos-accent)] flex items-center justify-center cursor-pointer transition-colors shadow-lg"
          >
            <Home className="w-4 h-4" />
          </button>
        )}

        <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-[var(--cosmos-line)] bg-[var(--cosmos-glass)] backdrop-blur-xl pointer-events-none shadow-md">
          <div className="w-6 h-6 rounded-full border border-[var(--cosmos-line-accent)] flex items-center justify-center text-[var(--cosmos-accent)] shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div className="leading-none">
            <div className="font-serif text-base font-bold text-[var(--cosmos-ink)]">
              {brandName}
            </div>
            <span className="block text-[9px] tracking-[0.14em] uppercase text-[var(--cosmos-muted)] mt-0.5">
              78 Cards
            </span>
          </div>
        </div>
      </div>

      {/* Top-Center Floating Whisper Pill */}
      <div className="fixed top-[max(env(safe-area-inset-top),0.75rem)] left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[calc(100vw-224px)] sm:max-w-[420px]">
        <div className="px-3.5 sm:px-5 py-1.5 rounded-full border border-[var(--cosmos-line)] bg-[var(--cosmos-glass)] backdrop-blur-xl text-center shadow-lg">
          <h1 className="font-serif text-sm sm:text-xl font-semibold leading-tight text-[var(--cosmos-ink)] truncate">
            {skyTitle}
          </h1>
          <p className="hidden sm:block text-[11px] text-[var(--cosmos-muted)] truncate mt-0.5">
            {skySubtitle}
          </p>
        </div>
      </div>

      {/* Top-Right Floating Controls */}
      <div
        ref={popoverRef}
        className="fixed top-[max(env(safe-area-inset-top),0.75rem)] right-3 sm:right-5 z-30 flex items-center gap-1.5 sm:gap-2"
      >
        {user && (
          <button
            type="button"
            onClick={onNavigatePayment}
            title={language === 'en' ? 'Top up Energy Tokens' : 'Nạp thêm Năng Lượng Token'}
            aria-label={language === 'en' ? 'Top up Energy Tokens' : 'Nạp thêm Năng Lượng Token'}
            className="hidden sm:flex items-center gap-1.5 px-3 min-h-[42px] rounded-full border border-[var(--cosmos-line)] bg-[var(--cosmos-glass)] hover:border-[var(--cosmos-line-accent)] backdrop-blur-xl text-xs font-semibold text-[var(--cosmos-accent)] transition-colors cursor-pointer"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--cosmos-accent)] animate-pulse" />
            <span className="tabular-nums">{(user.token_balance ?? 0).toFixed(2)}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            const playing = soundManager.toggleMute();
            setIsSoundActive(playing);
            toast(
              playing
                ? language === 'en'
                  ? '432Hz audio enabled'
                  : 'Đã bật âm thanh 432Hz'
                : language === 'en'
                ? 'Audio muted'
                : 'Đã tắt âm thanh'
            );
          }}
          aria-label={language === 'en' ? 'Toggle cosmic audio' : 'Bật hoặc tắt âm thanh'}
          className="hidden sm:flex min-w-[44px] min-h-[44px] rounded-full border border-[var(--cosmos-line)] bg-[var(--cosmos-glass)] backdrop-blur-xl text-[var(--cosmos-ink)] hover:border-[var(--cosmos-line-accent)] hover:text-[var(--cosmos-accent)] items-center justify-center cursor-pointer transition-colors"
        >
          {isSoundActive ? (
            <Volume2 className="w-4 h-4 text-[var(--cosmos-accent)]" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>

        {renderMode === 'sphere' && (
          <button
            type="button"
            onClick={orbit.toggleAutoRotate}
            aria-pressed={orbit.autoRotate}
            aria-label={
              orbit.autoRotate
                ? language === 'en'
                  ? 'Pause auto-orbit'
                  : 'Tạm dừng tự động xoay'
                : language === 'en'
                ? 'Resume auto-orbit'
                : 'Tiếp tục tự động xoay'
            }
            className="hidden sm:flex min-w-[44px] min-h-[44px] rounded-full border border-[var(--cosmos-line)] bg-[var(--cosmos-glass)] backdrop-blur-xl text-[var(--cosmos-ink)] hover:border-[var(--cosmos-line-accent)] hover:text-[var(--cosmos-accent)] items-center justify-center cursor-pointer transition-colors"
          >
            {orbit.autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        )}

        <button
          type="button"
          aria-expanded={orbitMenuOpen}
          aria-label={language === 'en' ? '3D Sphere settings' : 'Tùy chỉnh vòm cầu 3D'}
          onClick={() => setOrbitMenuOpen((prev) => !prev)}
          className="min-w-[44px] min-h-[44px] px-3 sm:px-3.5 rounded-full border border-[var(--cosmos-line)] bg-[var(--cosmos-glass-strong)] backdrop-blur-xl text-[var(--cosmos-ink)] hover:border-[var(--cosmos-line-accent)] hover:text-[var(--cosmos-accent)] flex items-center justify-center gap-2 text-xs font-medium cursor-pointer transition-colors shadow-lg"
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">
            {renderMode === 'sphere'
              ? language === 'en'
                ? '3D Sphere'
                : 'Vòm cầu 3D'
              : language === 'en'
              ? 'Ribbon'
              : 'Dải bài'}
          </span>
        </button>

        {orbitMenuOpen && (
          <div
            role="dialog"
            aria-label={language === 'en' ? '3D Sphere Settings' : 'Tùy chỉnh vòm cầu 3D'}
            className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(calc(100vw-24px),296px)] p-4 rounded-2xl border border-[var(--cosmos-line)] bg-[var(--cosmos-glass-strong)] backdrop-blur-2xl shadow-2xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--cosmos-muted)]">
                {language === 'en' ? 'View mode' : 'Chế độ xem'}
              </span>
              <button
                type="button"
                onClick={() => setRenderMode((m) => (m === 'sphere' ? 'ribbon' : 'sphere'))}
                className="min-h-[40px] px-3 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] hover:border-[var(--cosmos-line-accent)] text-xs font-medium text-[var(--cosmos-ink)] flex items-center gap-1.5 cursor-pointer"
              >
                {renderMode === 'sphere' ? (
                  <>
                    <Orbit className="w-3.5 h-3.5 text-[var(--cosmos-accent)]" />
                    <span>{language === 'en' ? '3D Sphere' : 'Vòm cầu 3D'}</span>
                  </>
                ) : (
                  <>
                    <Layers className="w-3.5 h-3.5 text-[var(--cosmos-accent)]" />
                    <span>{language === 'en' ? '2D Ribbon' : 'Dải bài 2D'}</span>
                  </>
                )}
              </button>
            </div>

            {renderMode === 'sphere' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--cosmos-muted)]">
                    {language === 'en' ? 'Orbit rotation' : 'Tự động xoay'}
                  </span>
                  <button
                    type="button"
                    onClick={orbit.toggleAutoRotate}
                    className="min-h-[40px] px-3 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] hover:border-[var(--cosmos-line-accent)] text-xs font-medium text-[var(--cosmos-ink)] flex items-center gap-1.5 cursor-pointer"
                  >
                    {orbit.autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>
                      {orbit.autoRotate
                        ? language === 'en'
                          ? 'On'
                          : 'Đang xoay'
                        : language === 'en'
                        ? 'Paused'
                        : 'Đang dừng'}
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--cosmos-muted)]">
                    {language === 'en' ? 'Orbit speed' : 'Tốc độ xoay'}
                  </span>
                  <button
                    type="button"
                    onClick={orbit.cycleSpeed}
                    className="min-h-[40px] px-3 rounded-xl border border-[var(--cosmos-line-accent)] bg-[rgba(212,175,90,0.12)] text-xs font-medium text-[var(--cosmos-accent)] cursor-pointer"
                  >
                    {language === 'en' ? orbit.speedSpec.labelEn : orbit.speedSpec.labelVi}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[var(--cosmos-muted)]">
                    {language === 'en' ? 'Direction' : 'Chiều xoay'}
                  </span>
                  <button
                    type="button"
                    onClick={orbit.toggleDirection}
                    className="min-h-[40px] px-3 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] hover:border-[var(--cosmos-line-accent)] text-xs font-medium text-[var(--cosmos-ink)] cursor-pointer"
                  >
                    {orbit.direction > 0
                      ? language === 'en'
                        ? 'Clockwise'
                        : 'Thuận chiều'
                      : language === 'en'
                      ? 'Counter'
                      : 'Ngược chiều'}
                  </button>
                </div>
              </>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--cosmos-muted)]">
                {language === 'en' ? 'Theme' : 'Giao diện'}
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                className="min-h-[40px] px-3 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] hover:border-[var(--cosmos-line-accent)] text-xs font-medium text-[var(--cosmos-ink)] flex items-center gap-1.5 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[var(--cosmos-accent)]" />
                    <span>Obsidian Dark</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[var(--cosmos-accent)]" />
                    <span>Alabaster Light</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[var(--cosmos-muted)]">
                {language === 'en' ? 'Language' : 'Ngôn ngữ'}
              </span>
              <button
                type="button"
                onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')}
                className="min-h-[40px] px-3 rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] hover:border-[var(--cosmos-line-accent)] text-xs font-medium text-[var(--cosmos-ink)] cursor-pointer"
              >
                {language === 'vi' ? 'Tiếng Việt' : 'English'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setOrbitMenuOpen(false);
                startShuffleRitual(false);
              }}
              className="min-h-[44px] w-full rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-input-bg)] hover:border-[var(--cosmos-line-accent)] text-xs font-medium text-[var(--cosmos-ink)] hover:text-[var(--cosmos-accent)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Reshuffle 78 Cards' : 'Xáo lại 78 lá bài'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Full-Viewport 3D Sphere / Ribbon / Shuffle / Collapse Stage */}
      <div className="absolute inset-0 z-10 flex items-center justify-center">
        {deckError ? (
          <div className="z-20 px-6 py-5 rounded-2xl border border-[var(--cosmos-line-accent)] bg-[var(--cosmos-glass-strong)] backdrop-blur-xl text-center space-y-3 max-w-xs">
            <p className="text-sm text-[var(--cosmos-ink)]">
              {language === 'en'
                ? 'Could not load the 78 Tarot cards.'
                : 'Không thể kết nối bộ 78 lá bài Tarot.'}
            </p>
            <button
              type="button"
              onClick={loadDeck}
              className="min-h-[44px] px-5 rounded-xl bg-[var(--cosmos-accent)] text-[var(--cosmos-accent-ink)] text-xs font-bold cursor-pointer"
            >
              {language === 'en' ? 'Retry' : 'Thử lại'}
            </button>
          </div>
        ) : state.deck.length === 0 ? (
          <div className="text-center text-sm text-[var(--cosmos-muted)]">
            {language === 'en' ? 'Aligning the 78 Tarot cards...' : 'Đang kết nối 78 lá bài Tarot...'}
          </div>
        ) : (
          <>
            <CosmosSphere
              deck={state.deck}
              phase={state.phase}
              renderMode={renderMode}
              pickedIndices={state.pickedIndices}
              layout={layout}
              backImageUrl={BACK_IMAGE}
              language={language}
              stageRef={orbit.stageRef}
              rigRef={orbit.rigRef}
              cardWrapRefs={orbit.cardWrapRefs}
              isTapClickAllowed={orbit.isTapClickAllowed}
              onHoverChange={orbit.setHovered}
              onPickCard={handlePickCard}
            />

            {(state.phase === 'gather' ||
              state.phase === 'cutInterleave' ||
              state.phase === 'redeal') && (
              <div className="absolute inset-0 z-20 flex items-center justify-center pb-32 sm:pb-24 pointer-events-none">
                <RitualShuffle
                  phase={state.phase}
                  backImageUrl={BACK_IMAGE}
                  holdMode={holdMode}
                  shuffleBeat={shuffleBeat}
                />
              </div>
            )}

            {state.phase === 'collapse' && (
              <div className="absolute inset-0 z-20 flex items-center justify-center pb-44 sm:pb-32">
                <DomeCollapseTrio
                  visible={state.phase === 'collapse'}
                  deck={state.deck}
                  pickedIndices={state.pickedIndices}
                  revealedSlots={state.revealedSlots}
                  activeSlot={state.activeSlot}
                  backImageUrl={BACK_IMAGE}
                  language={language}
                  onActivateSlot={handleActivateSlot}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Floating Bottom Ritual Dock */}
      <div
        ref={dockContainerRef}
        className="fixed bottom-[max(env(safe-area-inset-bottom),0.65rem)] inset-x-0 z-30 pointer-events-none"
      >
        <div className="pointer-events-auto">
          <PedestalDock
            deck={state.deck}
            pickedIndices={state.pickedIndices}
            revealedSlots={state.revealedSlots}
            activeSlot={state.activeSlot}
            landedSlot={landedSlot}
            backImageUrl={BACK_IMAGE}
            selectedField={state.selectedField}
            context={state.context}
            language={language}
            isShuffling={isShuffling}
            isDeckReady={state.deck.length >= 3}
            keyMode={keyMode}
            customProvider={customProvider}
            customApiKey={customApiKey}
            showByokPanel={showByokPanel}
            onToggleByokPanel={() => setShowByokPanel((p) => !p)}
            onKeyModeChange={setKeyMode}
            onProviderChange={(p) => {
              setCustomProvider(p);
              localStorage.setItem('tarot_byok_provider', p);
            }}
            onApiKeyChange={(k) => {
              setCustomApiKey(k);
              try {
                localStorage.removeItem('tarot_byok_key');
                if (k) {
                  sessionStorage.setItem('tarot_byok_key', k);
                } else {
                  sessionStorage.removeItem('tarot_byok_key');
                }
              } catch {
                // ignore
              }
            }}
            onSelectField={(f) => dispatch({ type: 'SET_FIELD', field: f })}
            onContextChange={(txt) => dispatch({ type: 'SET_CONTEXT', context: txt })}
            onActivateSlot={handleActivateSlot}
            onShuffleTap={handleShuffleTap}
            onShuffleHoldStart={handleShuffleHoldStart}
            onShuffleHoldEnd={handleShuffleHoldEnd}
            onMainActionClick={handleMainActionClick}
          />
        </div>
      </div>
    </div>
  );
};

export default CosmosReading;
