import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Sparkles, Heart, Briefcase, DollarSign, GraduationCap, Brain,
  RefreshCcw, Hand, Key, Eye, EyeOff, ShieldCheck, Zap,
  ChevronLeft, ChevronRight, RotateCcw, RotateCw, Play, Pause,
  Layers, Compass, Orbit
} from 'lucide-react';
import { api, API_ROOT } from '../../api';
import { TarotCard } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import CosmicHeroPortal from './CosmicHeroPortal';
import Mystic3DLoadingState from './Mystic3DLoadingState';
import TarotCardImage from '../common/TarotCardImage';
import { getCardBackdropTheme } from '../../utils/tarotBackdrop';
import { soundManager } from '../../utils/soundManager';
import { triggerCardSelectHaptic, triggerCardHoverHaptic, triggerSpreadCompleteHaptic } from '../../utils/haptics';
import { validateQuestionInput, MAX_QUESTION_LENGTH } from '../../utils/questionGuard';
import toast from 'react-hot-toast';

interface TarotReadingFormProps {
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
}

const SHOW_VIEW_TOGGLE = false;

type CardInfo = TarotCard;

/* ── Phase state machine ─────────────────────────────────────── */
type Phase = 'idle' | 'deck' | 'shuffling' | 'spread' | 'complete';
/* ===============================================================
   SUB-COMPONENT: Inside-Sphere Panorama + Continuous Orbit (v3.2.2)
   - 78 cards on 5 latitude rings (10+18+22+18+10) on a 3D sphere
   - Auto-orbit Y rotation + drag to rotate X/Y (clamp X -60..+60 deg)
   - Card-level hover (pointer-events-auto, cards spread wide enough)
   - Click = 3D flip + parabolic flight into 3 slots
   - Depth cue: opacity + z-index by posZ; back-hemisphere dimmed
   =============================================================== */
interface CelestialRainbowArcSpreadProps {
  deck: CardInfo[];
  selectedIndices: number[];
  drawingIndex: number | null;
  onCardClick: (index: number, e: React.MouseEvent) => void;
  onReshuffle: () => void;
  language: 'vi' | 'en';
  getCardColor: (index: number) => string;
  isMobile: boolean;
  BACK_IMAGE: string;
}

const COSMIC_STARS = [
  { top: '6%', left: '8%', size: 2, delay: '0.2s', dur: '3.4s', color: 'rgba(255,255,255,0.9)' },
  { top: '12%', left: '22%', size: 2.5, delay: '1.1s', dur: '4.2s', color: 'rgba(251,191,36,0.95)' },
  { top: '9%', left: '44%', size: 1.5, delay: '2.3s', dur: '2.9s', color: 'rgba(216,180,254,0.85)' },
  { top: '15%', left: '68%', size: 3, delay: '0.5s', dur: '3.8s', color: 'rgba(255,255,255,0.9)' },
  { top: '8%', left: '88%', size: 2, delay: '1.7s', dur: '4.5s', color: 'rgba(251,191,36,0.85)' },
  { top: '24%', left: '5%', size: 1.5, delay: '0.8s', dur: '3.1s', color: 'rgba(216,180,254,0.8)' },
  { top: '28%', left: '33%', size: 2, delay: '2.1s', dur: '4.0s', color: 'rgba(255,255,255,0.85)' },
  { top: '22%', left: '52%', size: 3, delay: '1.4s', dur: '3.6s', color: 'rgba(251,191,36,0.9)' },
  { top: '30%', left: '82%', size: 1.5, delay: '0.3s', dur: '4.4s', color: 'rgba(216,180,254,0.85)' },
  { top: '35%', left: '95%', size: 2, delay: '2.7s', dur: '3.3s', color: 'rgba(255,255,255,0.9)' },
  { top: '42%', left: '14%', size: 2.5, delay: '1.9s', dur: '4.1s', color: 'rgba(251,191,36,0.9)' },
  { top: '48%', left: '27%', size: 1.5, delay: '0.6s', dur: '3.0s', color: 'rgba(255,255,255,0.8)' },
  { top: '44%', left: '62%', size: 2, delay: '2.4s', dur: '3.7s', color: 'rgba(216,180,254,0.9)' },
  { top: '46%', left: '79%', size: 3, delay: '1.2s', dur: '4.3s', color: 'rgba(251,191,36,0.95)' },
  { top: '55%', left: '3%', size: 2, delay: '0.9s', dur: '3.5s', color: 'rgba(255,255,255,0.85)' },
  { top: '58%', left: '38%', size: 1.5, delay: '2.6s', dur: '2.8s', color: 'rgba(216,180,254,0.8)' },
  { top: '62%', left: '57%', size: 2.5, delay: '1.5s', dur: '4.2s', color: 'rgba(251,191,36,0.9)' },
  { top: '65%', left: '91%', size: 2, delay: '0.4s', dur: '3.9s', color: 'rgba(255,255,255,0.9)' },
  { top: '72%', left: '18%', size: 3, delay: '2.0s', dur: '3.6s', color: 'rgba(251,191,36,0.95)' },
  { top: '76%', left: '47%', size: 1.5, delay: '1.3s', dur: '4.6s', color: 'rgba(216,180,254,0.85)' },
  { top: '78%', left: '72%', size: 2, delay: '0.7s', dur: '3.2s', color: 'rgba(255,255,255,0.85)' },
  { top: '84%', left: '10%', size: 2, delay: '2.5s', dur: '4.0s', color: 'rgba(216,180,254,0.8)' },
  { top: '88%', left: '31%', size: 1.5, delay: '1.8s', dur: '3.4s', color: 'rgba(255,255,255,0.9)' },
  { top: '85%', left: '64%', size: 2.5, delay: '0.1s', dur: '4.4s', color: 'rgba(251,191,36,0.9)' },
  { top: '92%', left: '85%', size: 2, delay: '1.6s', dur: '3.7s', color: 'rgba(255,255,255,0.85)' },
];

// 5 latitude rings (inside-sphere panorama): 10 + 18 + 22 + 18 + 10 = 78
const SPHERE_RINGS = [
  { count: 10, phi: -35 },
  { count: 18, phi: -18 },
  { count: 22, phi: 0 },
  { count: 18, phi: 18 },
  { count: 10, phi: 35 },
];

const CARD_RING_MAP: Array<{ ring: number; col: number; count: number }> = [];
SPHERE_RINGS.forEach((ring, ri) => {
  for (let c = 0; c < ring.count; c++) {
    CARD_RING_MAP.push({ ring: ri, col: c, count: ring.count });
  }
});

const CelestialRainbowArcSpread: React.FC<CelestialRainbowArcSpreadProps> = React.memo(({
  selectedIndices,
  drawingIndex,
  onCardClick,
  onReshuffle,
  language,
  getCardColor,
  BACK_IMAGE,
}) => {
  // Responsive Breakpoint Geometry (Desktop >= 1024, Tablet 768-1023, Mobile < 768)
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isDesktop = windowWidth >= 1024;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;
  const isMobileScreen = windowWidth < 768;

  const R = isDesktop ? 760 : isTablet ? 600 : 460;
  const PERSPECTIVE = isDesktop ? 800 : isTablet ? 700 : 580;
  const cardW = isDesktop ? 76 : isTablet ? 64 : 52;
  const cardH = isDesktop ? 122 : isTablet ? 102 : 84;

  const sphereRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rotRef = useRef({ y: 0, x: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, velX: 0, velY: 0, dist: 0 });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Static geometry: camera stands at the sphere centre, theta = 0 is straight ahead (-z)
  const geom = React.useMemo(() => CARD_RING_MAP.map((cm) => {
    const ring = SPHERE_RINGS[cm.ring];
    const thetaDeg = (cm.col / cm.count) * 360;
    const phiRad = (ring.phi * Math.PI) / 180;
    const thetaRad = (thetaDeg * Math.PI) / 180;
    return {
      thetaDeg,
      phiDeg: ring.phi,
      x: R * Math.cos(phiRad) * Math.sin(thetaRad),
      y: R * Math.sin(phiRad),
      z: -R * Math.cos(phiRad) * Math.cos(thetaRad),
    };
  }), [R]);

  // Perpetual rAF loop: auto-orbit never stops; drag + inertia are layered on top
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const apply = () => {
      const { x, y } = rotRef.current;
      if (sphereRef.current) {
        sphereRef.current.style.transform = 'rotateX(' + x + 'deg) rotateY(' + y + 'deg)';
      }
      const cy = Math.cos((y * Math.PI) / 180);
      const sy = Math.sin((y * Math.PI) / 180);
      const cx = Math.cos((x * Math.PI) / 180);
      const sx = Math.sin((x * Math.PI) / 180);
      for (let i = 0; i < geom.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const g = geom[i];
        const z1 = -g.x * sy + g.z * cy;
        const zc = g.y * sx + z1 * cx;
        const depth = -zc; // distance in front of the camera
        let op = (depth - R * 0.5) / (R * 0.2);
        op = op < 0 ? 0 : op > 1 ? 1 : op;
        el.style.opacity = String(op);
        el.style.pointerEvents = op < 0.5 ? 'none' : 'auto';
      }
    };
    const loop = (now: number) => {
      const dt = Math.min(now - last, 50) / 16.67;
      last = now;
      const d = dragRef.current;
      const r = rotRef.current;
      if (!d.active) {
        r.y += d.velX * dt + 0.04 * dt;
        r.x = Math.max(-45, Math.min(45, r.x + d.velY * dt));
        d.velX *= 0.94;
        d.velY *= 0.94;
        if (Math.abs(d.velX) < 0.001) d.velX = 0;
        if (Math.abs(d.velY) < 0.001) d.velY = 0;
        r.y %= 360;
      }
      apply();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [geom, R]);

  // Window-level drag listeners (no pointer capture, so card clicks still fire)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d.active) return;
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.dist += Math.hypot(dx, dy);
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.velX = -dx * 0.12;
      d.velY = dy * 0.08;
      rotRef.current.y = (rotRef.current.y - dx * 0.22) % 360;
      rotRef.current.x = Math.max(-45, Math.min(45, rotRef.current.x + dy * 0.15));
    };
    const up = () => { dragRef.current.active = false; };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    d.active = true;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.velX = 0;
    d.velY = 0;
    d.dist = 0;
  };

  // Dedicated Mobile Touch Listeners for 1-finger 360 rotation
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    const d = dragRef.current;
    d.active = true;
    d.lastX = t.clientX;
    d.lastY = t.clientY;
    d.velX = 0;
    d.velY = 0;
    d.dist = 0;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - d.lastX;
    const dy = t.clientY - d.lastY;
    d.dist += Math.hypot(dx, dy);
    d.lastX = t.clientX;
    d.lastY = t.clientY;
    d.velX = -dx * 0.12;
    d.velY = dy * 0.08;
    rotRef.current.y = (rotRef.current.y - dx * 0.22) % 360;
    rotRef.current.x = Math.max(-45, Math.min(45, rotRef.current.x + dy * 0.15));
  };

  const handleTouchEnd = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      className={`relative w-full ${
        isDesktop ? 'h-[74dvh] min-h-[520px]' : isTablet ? 'h-[68dvh] min-h-[460px]' : 'h-[62dvh] min-h-[400px]'
      } overflow-hidden overscroll-contain flex items-center justify-center select-none`}
    >
      {/* Borderless cosmic nebula */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(88,28,135,0.4) 0%, rgba(17,5,40,0.97) 62%, #060410 100%)' }}
      >
        {(typeof COSMIC_STARS !== 'undefined' ? COSMIC_STARS : []).map((st, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-star-twinkle"
            style={{ top: st.top, left: st.left, width: st.size, height: st.size, backgroundColor: st.color, animationDelay: st.delay, animationDuration: st.dur }}
          />
        ))}
      </div>

      {/* Controls (only buttons are interactive) */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 pt-3 pointer-events-none">
        <span className="text-xs text-purple-300/60">
          {language === 'en' ? 'Drag or swipe to look around you' : 'Kéo hoặc vuốt để nhìn quanh vũ trụ'}
        </span>
        <div className="flex items-center gap-2 pointer-events-auto">
          <span className="text-xs font-semibold" style={{ color: 'rgba(251,191,36,0.85)' }}>
            {selectedIndices.length}/3 {language === 'en' ? 'selected' : 'đã chọn'}
          </span>
          <button
            type="button"
            onClick={onReshuffle}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            style={{ background: 'rgba(251,191,36,0.15)', border: '1px solid rgba(251,191,36,0.3)', color: '#fbbf24' }}
          >
            <RefreshCcw className="w-3 h-3" />
            {language === 'en' ? 'Reshuffle' : 'Xáo lại'}
          </button>
        </div>
      </div>

      {/* Viewport: camera at the sphere centre with unified pointer & touch controls */}
      <div
        className="absolute inset-0 overscroll-contain"
        style={{ perspective: PERSPECTIVE + 'px', perspectiveOrigin: '50% 50%', touchAction: 'none', overscrollBehavior: 'contain', cursor: 'grab' }}
        onPointerDown={handlePointerDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: 0,
            height: 0,
            transformStyle: 'preserve-3d',
            transform: 'translateZ(' + PERSPECTIVE + 'px)',
          }}
        >
          <div
            ref={sphereRef}
            style={{ position: 'absolute', width: 0, height: 0, transformStyle: 'preserve-3d', willChange: 'transform' }}
          >
            {geom.map((g, i) => {
              const isSelected = selectedIndices.includes(i);
              const isDrawing = drawingIndex === i;
              const isHovered = hoveredIdx === i && !isSelected && !isDrawing;
              const color = getCardColor(i);
              return (
                <div
                  key={i}
                  ref={(el) => { cardRefs.current[i] = el; }}
                  style={{
                    position: 'absolute',
                    width: cardW,
                    height: cardH,
                    marginLeft: -cardW / 2,
                    marginTop: -cardH / 2,
                    transform: 'translate3d(' + g.x + 'px,' + g.y + 'px,' + g.z + 'px) rotateY(' + (-g.thetaDeg) + 'deg) rotateX(' + g.phiDeg + 'deg)',
                    transformStyle: 'preserve-3d',
                    visibility: isSelected || isDrawing ? 'hidden' : 'visible',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={() => {
                    setHoveredIdx(i);
                    triggerCardHoverHaptic();
                  }}
                  onMouseLeave={() => setHoveredIdx((h) => (h === i ? null : h))}
                  onClick={(ev) => {
                    if (dragRef.current.dist > 8) return;
                    if (!isSelected) onCardClick(i, ev);
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: 8,
                      overflow: 'hidden',
                      background: '#12082a',
                      border: isHovered ? '2px solid rgba(234,179,8,0.95)' : '1px solid rgba(168,85,247,0.3)',
                      boxShadow: isHovered
                        ? '0 0 25px rgba(234,179,8,0.8), 0 0 45px rgba(168,85,247,0.4)'
                        : '0 4px 16px rgba(0,0,0,0.6), 0 0 10px ' + color.replace('0.8', '0.12'),
                      transform: isHovered ? 'translateZ(40px) scale(1.15)' : 'translateZ(0px) scale(1)',
                      transition: 'transform 0.22s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.22s, border-color 0.22s',
                    }}
                  >
                    <img
                      src={BACK_IMAGE}
                      alt=""
                      draggable={false}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Orbit decoupling: the picked card leaves the sphere and flips in the overlay */}
      {drawingIndex !== null && (
        <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
          <div
            key={drawingIndex}
            className="animate-arc-flip-extract rounded-xl overflow-hidden"
            style={{
              width: isMobileScreen ? 88 : 112,
              height: isMobileScreen ? 140 : 180,
              border: '2px solid rgba(234,179,8,0.95)',
              boxShadow: '0 0 40px rgba(234,179,8,0.8), 0 0 80px rgba(168,85,247,0.5)',
            }}
          >
            <img src={BACK_IMAGE} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </div>
      )}

      <div className="absolute bottom-2 left-0 right-0 z-20 flex justify-center pointer-events-none">
        <span className="text-xs text-purple-300/50">
          {language === 'en' ? 'Drag to look around • Tap a card to draw' : 'Kéo để nhìn quanh • Chạm vào lá bài để rút'}
        </span>
      </div>
    </div>
  );
});

const TarotReadingForm: React.FC<TarotReadingFormProps> = ({
  onSubmit,
  isLoading,
  isLoggedIn,
  onAuthRequired,
  onActiveCardChange,
}) => {
  const { t, language } = useLanguage();
  const [deck, setDeck] = useState<CardInfo[]>([]);
  const [selectedField, setSelectedField] = useState('Tình cảm');
  const [context, setContext] = useState(() => {
    try {
      const prefill = sessionStorage.getItem('tarot_prefill_question') || '';
      if (prefill) sessionStorage.removeItem('tarot_prefill_question');
      return prefill;
    } catch {
      return '';
    }
  });
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [revealedSlots, setRevealedSlots] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [activeBackdropIndex, setActiveBackdropIndex] = useState<number | null>(null);
  const [isFlipping, setIsFlipping] = useState<number | null>(null);

  const slotLabels = [t('past'), t('present'), t('future')];

  const fields = [
    { id: 'Tình cảm', icon: <Heart className="w-4 h-4" />, label: t('domainLove') },
    { id: 'Sự nghiệp', icon: <Briefcase className="w-4 h-4" />, label: t('domainCareer') },
    { id: 'Tài chính', icon: <DollarSign className="w-4 h-4" />, label: t('domainFinance') },
    { id: 'Học tập', icon: <GraduationCap className="w-4 h-4" />, label: t('domainStudy') },
    { id: 'Tâm lý', icon: <Brain className="w-4 h-4" />, label: t('domainSpirit') },
  ];

  /* Phase flow: idle → deck → shuffling → spread → (picks 3) → complete */
  const [phase, setPhase] = useState<Phase>('idle');
  const [shuffleCount, setShuffleCount] = useState(0);

  /* ── 3D Organic Spread & View State (v2.8.1) ───────────────── */
  const [viewMode, setViewMode] = useState<'arc' | 'ribbon'>('arc');
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [drawingOrbitIndex, setDrawingOrbitIndex] = useState<number | null>(null);

  // Drag-to-scroll & Wheel refs and state (for ribbon mode)
  const ribbonRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollStartLeft, setScrollStartLeft] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  // BYOK states (keep personal API key in sessionStorage only, purge legacy localStorage entry)
  const [keyMode, setKeyMode] = useState<'system' | 'custom'>('system');
  const [customProvider, setCustomProvider] = useState<'gemini' | 'openai' | 'deepseek'>(() => {
    return (localStorage.getItem('tarot_byok_provider') as 'gemini' | 'openai' | 'deepseek') || 'gemini';
  });
  const [customApiKey, setCustomApiKey] = useState(() => {
    try {
      localStorage.removeItem('tarot_byok_key');
    } catch {
      // ignore storage access error
    }
    return sessionStorage.getItem('tarot_byok_key') || '';
  });
  const [showApiKey, setShowApiKey] = useState(false);

  const handleApiKeyChange = (val: string) => {
    setCustomApiKey(val);
    try {
      localStorage.removeItem('tarot_byok_key');
      if (val) {
        sessionStorage.setItem('tarot_byok_key', val);
      } else {
        sessionStorage.removeItem('tarot_byok_key');
      }
    } catch {
      // ignore
    }
  };

  const handleProviderChange = (val: 'gemini' | 'openai' | 'deepseek') => {
    setCustomProvider(val);
    localStorage.setItem('tarot_byok_provider', val);
  };

  const BACK_IMAGE = `${API_ROOT}/tarot/mat_sau.png`;

  /* ── Load 78 cards from backend ─────────────────────────────── */
  useEffect(() => {
    const fetchDeck = async () => {
      try {
        const res = await api.getTarotDeck();
        if (res.cards) {
          setDeck(res.cards);
        }
      } catch (err) {
        console.error('Failed to load card deck', err);
      }
    };
    fetchDeck();
  }, []);

  /* ── Fisher-Yates shuffle ──────────────────────────────────── */
  const shuffleDeck = useCallback(() => {
    setDeck(prev => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
  }, []);

  /* ── Phase: Start → Deck ───────────────────────────────────── */
  const handleStart = () => {
    if (!isLoggedIn) {
      onAuthRequired();
      return;
    }
    setPhase('deck');
  };

  /* ── Phase: Deck / Reset → Shuffling (1.6s) → Spread ───────── */
  const handleShuffle = useCallback(() => {
    if (phase === 'shuffling') return;

    soundManager.playShuffle();
    setSelectedIndices([]);
    setRevealedSlots([false, false, false]);
    setActiveBackdropIndex(null);
    onActiveCardChange?.(null);
    setPhase('shuffling');
    if (deck && deck.length > 0) {
      setDeck(prev => {
        if (!prev || prev.length === 0) return prev;
        const arr = [...prev];
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
      });
    }
    setShuffleCount(c => c + 1);

    // 1.6s high-speed 3D Riffle shuffle animation, then transition to ribbon spread
    setTimeout(() => {
      setPhase('spread');
      // Auto scroll ribbon slightly to center after entering spread
      setTimeout(() => {
        if (ribbonRef.current) {
          ribbonRef.current.scrollTo({ left: 350, behavior: 'smooth' });
        }
      }, 100);
    }, 1600);
  }, [phase, deck]);

  /* ── Card selection logic ──────────────────────────────────── */
  const handleCardClick = useCallback((index: number) => {
    // If user was dragging to scroll, ignore click
    if (hasDragged) return;
    if (phase !== 'spread') return;
    if (isFlipping !== null || selectedIndices.includes(index) || selectedIndices.length >= 3) return;

    setIsFlipping(index);
    soundManager.playCardFlip();
    triggerCardSelectHaptic();

    setTimeout(() => {
      setSelectedIndices(prev => [...prev, index]);
      setIsFlipping(null);

      // Once 3rd card lands face-down, move to the manual reveal/complete stage
      if (selectedIndices.length === 2) {
        triggerSpreadCompleteHaptic();
        setTimeout(() => setPhase('complete'), 550);
      }
    }, 600);
  }, [hasDragged, phase, isFlipping, selectedIndices]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /* ── 3D Orbit Card Selection with Ascension Animation (lands face-down) ── */
  const handleOrbitCardClick = useCallback((index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (phase !== 'spread') return;
    if (isFlipping !== null || drawingOrbitIndex !== null || selectedIndices.includes(index) || selectedIndices.length >= 3) return;

    setDrawingOrbitIndex(index);
    soundManager.playCardFlip();
    triggerCardSelectHaptic();

    setTimeout(() => {
      setSelectedIndices(prev => [...prev, index]);
      setDrawingOrbitIndex(null);

      if (selectedIndices.length === 2) {
        triggerSpreadCompleteHaptic();
        setTimeout(() => {
          setPhase('complete');
        }, 550);
      }
    }, 550);
  }, [phase, isFlipping, drawingOrbitIndex, selectedIndices]);

  /* ── Tap to Reveal a Drawn Slot or Switch Active Backdrop ──── */
  const handleSlotClick = useCallback((slotIdx: number) => {
    const cardIndex = selectedIndices[slotIdx];
    if (cardIndex === undefined || !deck[cardIndex]) return;
    const card = deck[cardIndex];

    if (!revealedSlots[slotIdx]) {
      triggerCardSelectHaptic();
      soundManager.playCardFlip();
      setRevealedSlots(prev => {
        const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
        next[slotIdx] = true;
        if (next.every(Boolean)) {
          triggerSpreadCompleteHaptic();
          setTimeout(() => soundManager.playMysticSuccess(), 250);
        }
        return next;
      });
      setActiveBackdropIndex(slotIdx);
      onActiveCardChange?.(card);
    } else {
      triggerCardHoverHaptic();
      setActiveBackdropIndex(slotIdx);
      onActiveCardChange?.(card);
    }
  }, [selectedIndices, deck, revealedSlots, onActiveCardChange]);

  const handleRevealAll = useCallback(() => {
    if (selectedIndices.length < 3) return;
    triggerSpreadCompleteHaptic();
    soundManager.playCardFlip();
    setTimeout(() => soundManager.playMysticSuccess(), 280);
    setRevealedSlots([true, true, true]);
    const targetSlot = activeBackdropIndex ?? 2;
    setActiveBackdropIndex(targetSlot);
    const cardIdx = selectedIndices[targetSlot];
    if (cardIdx !== undefined && deck[cardIdx]) {
      onActiveCardChange?.(deck[cardIdx]);
    }
  }, [selectedIndices, deck, activeBackdropIndex, onActiveCardChange]);

  /* ── Reset to initial deck state ───────────────────────────── */
  const resetSelection = useCallback(() => {
    setSelectedIndices([]);
    setRevealedSlots([false, false, false]);
    setActiveBackdropIndex(null);
    onActiveCardChange?.(null);
    setIsFlipping(null);
    setDrawingOrbitIndex(null);
    setPhase('deck');
  }, [onActiveCardChange]);

  /* ── Drag-to-scroll handlers ───────────────────────────────── */
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!ribbonRef.current) return;
    setIsDragging(true);
    setHasDragged(false);
    setStartX(e.pageX - ribbonRef.current.offsetLeft);
    setScrollStartLeft(ribbonRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !ribbonRef.current) return;
    e.preventDefault();
    const x = e.pageX - ribbonRef.current.offsetLeft;
    const walk = (x - startX) * 1.6; // Scroll speed multiplier
    if (Math.abs(walk) > 6) {
      setHasDragged(true);
    }
    ribbonRef.current.scrollLeft = scrollStartLeft - walk;
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    // Short timeout to reset hasDragged so regular click isn't swallowed permanently
    setTimeout(() => setHasDragged(false), 50);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    setTimeout(() => setHasDragged(false), 50);
  };

  /* ── Mouse Wheel handler (vertical to horizontal scroll) ───── */
  const handleWheel = (e: React.WheelEvent) => {
    if (!ribbonRef.current) return;
    if (e.deltaY !== 0) {
      ribbonRef.current.scrollLeft += e.deltaY * 1.2;
    }
  };

  /* ── Manual Arrow Navigation ───────────────────────────────── */
  const scrollRibbon = (offset: number) => {
    if (!ribbonRef.current) return;
    ribbonRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  /* ── Form submission ───────────────────────────────────────── */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIndices.length < 3) return;
    const validation = validateQuestionInput(context, language);
    if (!validation.valid) {
      toast.error(validation.message || 'Câu hỏi không hợp lệ.');
      return;
    }
    const finalContext = context.trim() || (language === 'en' ? 'No specific context provided.' : 'Chưa cung cấp bối cảnh cụ thể.');
    const selectedCardsNames = selectedIndices
      .map(idx => (deck && deck[idx] ? deck[idx].name : null))
      .filter(Boolean) as string[];

    if (keyMode === 'custom') {
      if (!customApiKey.trim()) {
        alert(language === 'en' ? "Please enter your personal API Key for free readings!" : "Vui lòng nhập API Key cá nhân của bạn để trải bài miễn phí!");
        return;
      }
      onSubmit(selectedCardsNames, selectedField, finalContext, customProvider, customApiKey.trim(), language);
    } else {
      onSubmit(selectedCardsNames, selectedField, finalContext, undefined, undefined, language);
    }
  };

  /* ── Aura colors per card ──────────────────────────────────── */
  const getCardColor = (index: number) => {
    const colors = [
      'rgba(168,85,247,0.8)',  // Purple
      'rgba(236,72,153,0.8)',  // Pink
      'rgba(245,158,11,0.8)',  // Amber
      'rgba(20,184,166,0.8)',  // Teal
      'rgba(99,102,241,0.8)',  // Indigo
      'rgba(239,68,68,0.8)',   // Crimson
    ];
    return colors[index % colors.length];
  };

  /* ════════════════════════════════════════════════════════════
     RENDER: Loading State (Mystic 3D Celestial Orb)
     ════════════════════════════════════════════════════════════ */
  if (isLoading) {
    const activeNames = selectedIndices.map(idx => deck[idx]?.name || `Lá bài ${idx + 1}`);
    return (
      <Mystic3DLoadingState
        cardNames={activeNames}
        field={selectedField}
        language={language}
      />
    );
  }

  /* ════════════════════════════════════════════════════════════
     RENDER: Phase IDLE — Cosmic Hero Portal
     ════════════════════════════════════════════════════════════ */
  if (phase === 'idle') {
    return <CosmicHeroPortal onStart={handleStart} />;
  }

  const revealedCount = revealedSlots.filter(Boolean).length;
  const allRevealed = selectedIndices.length === 3 && revealedSlots.every(Boolean);
  const activeBackdropCard =
    activeBackdropIndex !== null && revealedSlots[activeBackdropIndex] && selectedIndices[activeBackdropIndex] !== undefined
      ? deck[selectedIndices[activeBackdropIndex]] || null
      : null;
  const activeBackdropTheme = activeBackdropCard ? getCardBackdropTheme(activeBackdropCard) : null;

  /* ════════════════════════════════════════════════════════════
     RENDER: Main Tarot Experience
     ════════════════════════════════════════════════════════════ */
  return (
    <div
      data-testid="reading-stage-container"
      className="w-full max-w-7xl mx-auto bg-[#f8f6f0]/35 dark:bg-[#090812]/25 rounded-[2rem] md:rounded-[3rem] border border-black/10 dark:border-purple-500/20 shadow-[0_10px_40px_rgba(180,140,80,0.12)] dark:shadow-[0_0_80px_rgba(0,0,0,0.45)] tarot-fade-in overflow-hidden relative"
    >

      {/* ── Header ──────────────────────────────────────────── */}
      <div className="text-center pt-6 md:pt-8 pb-3 px-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-500 to-amber-500 dark:from-purple-300 dark:via-pink-300 dark:to-amber-300 mb-2 tracking-tight drop-shadow-[0_2px_10px_rgba(255,255,255,0.75)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          {phase === 'deck' && (language === 'en' ? 'Mystical Deck' : 'Tụ Bài Huyền Bí')}
          {phase === 'shuffling' && (language === 'en' ? 'Shuffling Cosmic Energies...' : 'Đang Xáo Bài Ma Thuật...')}
          {phase === 'spread' && (language === 'en' ? 'Destiny Spread' : 'Dải Bài Vận Mệnh')}
          {phase === 'complete' && !allRevealed && (language === 'en' ? 'Awaken Your 3 Cards' : 'Khai Mở Từng Lá Bài')}
          {phase === 'complete' && allRevealed && (language === 'en' ? '3 Cards Revealed' : '3 Lá Bài Đã Khai Mở')}
        </h2>
        <p className="text-[#2d1b4e] dark:text-purple-100/90 font-semibold text-xs sm:text-sm md:text-base max-w-2xl mx-auto drop-shadow-[0_1px_6px_rgba(255,255,255,0.85)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          {phase === 'deck' && (language === 'en' ? 'Click SHUFFLE CARDS to harmonize cosmic energy' : 'Bấm XÁO BÀI để kết nối năng lượng vũ trụ')}
          {phase === 'shuffling' && (language === 'en' ? 'The cards are interweaving destiny energies...' : 'Các lá bài đang hòa quyện năng lượng định mệnh...')}
          {phase === 'spread' && (language === 'en' ? 'Scroll or drag horizontally to browse 78 cards • Tap to select' : 'Lướt dải bài và nhấp chọn 3 lá bài bạn cảm nhận mạnh mẽ nhất')}
          {phase === 'complete' && !allRevealed && t('reveal_prompt')}
          {phase === 'complete' && allRevealed && (language === 'en' ? 'Tap any revealed card to shift the cosmic backdrop • Share your context below' : 'Chạm lại từng lá để đổi không gian năng lượng • Nhập bối cảnh để AI giải nghĩa')}
        </p>
      </div>

      {/* ── Top 3 Selected Card Slots (Quá khứ - Hiện tại - Tương lai) ── */}
      <div className="flex justify-center gap-2.5 sm:gap-4 md:gap-8 px-2 sm:px-4 py-2 md:py-4">
        {[0, 1, 2].map((i) => {
          const cardIndex = selectedIndices[i];
          const card = cardIndex !== undefined && deck && deck[cardIndex] ? deck[cardIndex] : null;
          const isSlotRevealed = Boolean(card && revealedSlots[i]);
          const isActiveBackdrop = isSlotRevealed && activeBackdropIndex === i;
          const slotTheme = card ? getCardBackdropTheme(card) : null;
          const cardColor = isSlotRevealed && slotTheme
            ? slotTheme.accentColor
            : (cardIndex !== undefined ? getCardColor(cardIndex) : 'rgba(255,255,255,0.1)');

          return (
            <div key={i} className="flex flex-col items-center gap-1.5 md:gap-2">
              <div
                className="relative w-[92px] sm:w-[112px] md:w-[136px] lg:w-[148px] aspect-[7/12]"
                style={{ perspective: '1000px' }}
              >
                {card ? (
                  <button
                    type="button"
                    data-testid={`tarot-slot-${i}`}
                    data-revealed={isSlotRevealed ? 'true' : 'false'}
                    data-active-backdrop={isActiveBackdrop ? 'true' : 'false'}
                    onClick={() => handleSlotClick(i)}
                    aria-label={
                      isSlotRevealed
                        ? `${slotLabels[i]}: ${card.name}`
                        : `${slotLabels[i]}: ${t('tap_to_reveal')}`
                    }
                    className={`w-full h-full min-h-[44px] rounded-xl md:rounded-2xl overflow-hidden border-2 shadow-2xl tarot-slot-arrive relative cursor-pointer transition-transform duration-300 hover:scale-[1.03] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isActiveBackdrop ? 'ring-2 ring-amber-400 scale-[1.03]' : ''
                    }`}
                    style={{
                      borderColor: isActiveBackdrop ? '#fbbf24' : cardColor,
                      boxShadow: isActiveBackdrop
                        ? `0 0 28px ${cardColor}, 0 0 56px rgba(251,191,36,0.45)`
                        : `0 0 22px ${cardColor}`,
                    }}
                  >
                    {/* 3D flip container */}
                    <div
                      className="w-full h-full"
                      style={{
                        transformStyle: 'preserve-3d',
                        transition: 'transform 0.75s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                        transform: isSlotRevealed ? 'rotateY(180deg)' : 'rotateY(0deg)',
                      }}
                    >
                      {/* Back face (Face-down until tapped) */}
                      <div className="absolute inset-0 w-full h-full" style={{ backfaceVisibility: 'hidden' }}>
                        <img src={BACK_IMAGE} alt="Card Back" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-purple-950/20 to-black/30 pointer-events-none" />
                        <div className="absolute inset-x-1.5 bottom-2 flex justify-center pointer-events-none">
                          <span className="px-2 py-1 rounded-full bg-amber-400/90 text-[#1a0d2e] text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-md animate-pulse whitespace-nowrap">
                            {t('tap_to_reveal')}
                          </span>
                        </div>
                      </div>
                      {/* Front face (Revealed card with Zero-CLS TarotCardImage) */}
                      <div
                        className="absolute inset-0 w-full h-full"
                        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                      >
                        <TarotCardImage
                          src={card?.img ? `${API_ROOT}/tarot/cards/${card.img}` : BACK_IMAGE}
                          alt={card?.name || 'Card'}
                          fallbackSrc={BACK_IMAGE}
                          eager
                          className="w-full h-full"
                        />
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black via-black/80 to-transparent p-1.5 md:p-2.5 text-center pointer-events-none">
                          <span className="block text-[8px] sm:text-[9px] md:text-[11px] font-black text-amber-200 uppercase tracking-wider truncate">
                            {card?.name || ''}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* Shimmer overlay */}
                    <div className="absolute inset-0 tarot-shimmer pointer-events-none" />
                  </button>
                ) : (
                  <div className="w-full h-full rounded-xl md:rounded-2xl border-2 border-dashed border-amber-400/35 dark:border-white/15 flex flex-col items-center justify-center text-gray-500 dark:text-white/30 text-xs animate-pulse hover:border-purple-500/40 transition-colors bg-amber-50/60 dark:bg-white/[0.03] backdrop-blur-sm">
                    <div className="mb-1.5 sm:mb-2 w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full border border-amber-400/40 dark:border-white/15 flex items-center justify-center font-black text-xs sm:text-sm md:text-base bg-amber-100/70 dark:bg-white/5 text-[#2d1b4e] dark:text-purple-300">
                      {i + 1}
                    </div>
                    <span className="text-[10px] md:text-xs italic text-[#5a4878] dark:text-purple-300/50">
                      {language === 'en' ? 'Awaiting' : 'Chờ rút'}
                    </span>
                  </div>
                )}
              </div>
              <span className="text-[10px] md:text-xs font-extrabold text-[#1e1435] dark:text-purple-100 uppercase tracking-widest drop-shadow-[0_1px_4px_rgba(255,255,255,0.85)] dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">{slotLabels[i]}</span>
            </div>
          );
        })}
      </div>

      {/* ── Selection Progress / Reveal Controls Badge ─────── */}
      <div className="flex flex-col items-center justify-center gap-2.5 px-3 pb-3">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold bg-amber-100/80 dark:bg-purple-950/60 backdrop-blur-md border border-amber-400/40 dark:border-purple-500/35 text-[#2d1b4e] dark:text-purple-100 shadow-sm dark:shadow-[0_0_15px_rgba(168,85,247,0.2)] text-center">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 shrink-0" />
          {selectedIndices.length === 0 && (language === 'en' ? 'Choose 3 cards from the spread below' : 'Chọn 3 lá bài từ dải bài bên dưới')}
          {selectedIndices.length === 1 && (language === 'en' ? 'Selected 1 / 3 cards' : 'Đã chọn 1 / 3 lá bài')}
          {selectedIndices.length === 2 && (language === 'en' ? 'Selected 2 / 3 cards (1 remaining)' : 'Đã chọn 2 / 3 lá bài (Còn 1 lá)')}
          {selectedIndices.length === 3 && !allRevealed && (
            language === 'en'
              ? `Opened ${revealedCount} / 3 cards — Tap each card to reveal`
              : `Đã mở ${revealedCount} / 3 lá — Chạm từng lá để lật mở`
          )}
          {allRevealed && activeBackdropCard && activeBackdropTheme ? (
            <span>
              {t('viewing_backdrop')}: <strong className="text-amber-700 dark:text-amber-300">{activeBackdropCard.name}</strong> ({language === 'en' ? activeBackdropTheme.elementLabelEn : activeBackdropTheme.elementLabelVi})
            </span>
          ) : allRevealed ? (
            language === 'en' ? 'All 3 cards revealed ✨' : 'Đã mở đủ 3 lá bài ✨'
          ) : null}
        </span>

        {/* Action bar during Face-Down Reveal Phase */}
        {phase === 'complete' && !allRevealed && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 pb-4">
            <button
              type="button"
              data-testid="btn-reveal-all"
              onClick={handleRevealAll}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white text-xs sm:text-sm font-black uppercase tracking-wider shadow-lg shadow-amber-500/25 transition-all active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{t('reveal_all')}</span>
            </button>
            <button
              type="button"
              onClick={resetSelection}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/70 dark:bg-white/10 hover:bg-purple-100 dark:hover:bg-purple-600/25 border border-amber-400/35 dark:border-white/15 text-xs font-bold text-[#2d1b4e] dark:text-purple-200 transition-colors cursor-pointer backdrop-blur-md"
            >
              <RefreshCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{language === 'en' ? 'Choose other cards' : 'Chọn lại bài khác'}</span>
            </button>
          </div>
        )}
      </div>

      {/* ── Dual View Mode Toggle (v2.8.0) ──────────────────── */}
      {/* Tạm ẩn: chỉ còn Vòm Cầu 3D (đặt SHOW_VIEW_TOGGLE = true để bật lại Dải Bài Trải Ngang) */}
      {SHOW_VIEW_TOGGLE && phase === 'spread' && (
        <div className="flex items-center justify-center gap-2 pt-1 pb-3">
          <div className="inline-flex p-1 rounded-2xl bg-amber-100/70 dark:bg-black/60 border border-amber-400/30 dark:border-purple-500/30 backdrop-blur-md shadow-inner">
            <button
              type="button"
              onClick={() => setViewMode('arc')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all duration-300 cursor-pointer ${
                viewMode === 'arc'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)] scale-[1.02]'
                  : 'text-[#4a3b68] dark:text-purple-300/60 hover:text-purple-600 dark:hover:text-purple-200'
              }`}
            >
              <Orbit className="w-3.5 h-3.5" />
              <span>{language === 'en' ? '🌐 3D Celestial Sphere' : '🌐 Vòm Cầu 3D Vũ Trụ'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('ribbon')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all duration-300 cursor-pointer ${
                viewMode === 'ribbon'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.6)] scale-[1.02]'
                  : 'text-[#4a3b68] dark:text-purple-300/60 hover:text-purple-600 dark:hover:text-purple-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{language === 'en' ? '📜 Single-Row Ribbon' : '📜 Dải Bài Trải Ngang (1 Hàng)'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
         PHASE: DECK (Compact 3D Stack At Center)
         ════════════════════════════════════════════════════════ */}
      {phase === 'deck' && (
        <div className="relative flex flex-col items-center justify-center py-16 md:py-24 tarot-fade-in">
          {/* Ambient glow background */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-72 h-72 md:w-96 md:h-96 bg-purple-600/15 rounded-full blur-[120px] tarot-pulse-glow" />
          </div>

          {/* 3D Deck stack */}
          <div
            className="relative w-28 h-44 md:w-36 md:h-56 mb-10 tarot-deck-breathe"
            style={{ perspective: '800px', transformStyle: 'preserve-3d' }}
          >
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute inset-0 rounded-xl md:rounded-2xl border border-purple-500/30 shadow-2xl overflow-hidden"
                style={{
                  transform: `translate3d(0, ${-i * 1.8}px, ${-i * 3}px) rotate(${(i - 6) * 0.4}deg)`,
                  zIndex: 20 - i,
                  filter: `brightness(${1 - i * 0.04})`,
                }}
              >
                <img src={BACK_IMAGE} alt="Deck" className="w-full h-full object-cover" loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f]/60 to-transparent" />
              </div>
            ))}
            {/* Pulsing Aura around deck */}
            <div className="absolute -inset-6 rounded-3xl bg-gradient-to-tr from-purple-600/30 via-amber-500/15 to-pink-500/30 blur-2xl tarot-pulse-glow pointer-events-none" />
          </div>

          {/* Shuffle button — Guaranteed clickable & prominent */}
          <button
            onClick={handleShuffle}
            className="relative z-[100] group px-12 py-5 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 rounded-2xl font-black text-xl text-white shadow-[0_12px_45px_rgba(168,85,247,0.5)] hover:shadow-[0_15px_65px_rgba(168,85,247,0.8)] transition-all duration-300 hover:-translate-y-1 active:scale-95 overflow-hidden touch-manipulation cursor-pointer"
            style={{ pointerEvents: 'auto' }}
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <span className="relative z-10 flex items-center gap-3 font-title tracking-widest">
              <RefreshCcw className="w-6 h-6 group-hover:rotate-180 transition-transform duration-700" />
              {t('btnShuffle')}
            </span>
          </button>
          <p className="text-[#5a4878] dark:text-purple-400/50 text-xs mt-4 font-medium tracking-wide">
            {shuffleCount > 0
              ? (language === 'en' ? `Shuffled ${shuffleCount} times` : `Đã xáo ${shuffleCount} lần`)
              : (language === 'en' ? 'Click to connect with cosmic energies' : 'Bấm để kết nối năng lượng vũ trụ')}
          </p>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
         PHASE: SHUFFLING (3D Riffle Shuffle 60 FPS)
         ════════════════════════════════════════════════════════ */}
      {phase === 'shuffling' && (
        <div className="relative flex flex-col items-center justify-center py-16 md:py-24 tarot-fade-in overflow-hidden">
          {/* Ambient cosmic particles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(16)].map((_, i) => (
              <div
                key={i}
                className="absolute w-1.5 h-1.5 bg-purple-400 rounded-full tarot-particle"
                style={{
                  left: `${(i * 6.5) % 100}%`,
                  top: `${(i * 7.5) % 100}%`,
                  animationDelay: `${(i * 0.15)}s`,
                  animationDuration: '1.4s',
                }}
              />
            ))}
          </div>

          {/* 3D Riffle Shuffle Stage */}
          <div
            className="relative w-72 h-48 md:w-96 md:h-64 mb-8"
            style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
          >
            {/* Left Stack (splits left) */}
            <div className="absolute inset-0 tarot-riffle-left" style={{ transformStyle: 'preserve-3d' }}>
              {[...Array(8)].map((_, i) => (
                <div
                  key={`l-${i}`}
                  className="absolute rounded-xl md:rounded-2xl border border-purple-500/40 shadow-2xl overflow-hidden"
                  style={{
                    width: '42%',
                    height: '90%',
                    left: '8%',
                    top: '5%',
                    transform: `translate3d(0, ${-i * 1.5}px, ${-i * 2}px)`,
                    zIndex: 10 - i,
                  }}
                >
                  <img src={BACK_IMAGE} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-purple-900/30" />
                </div>
              ))}
            </div>

            {/* Right Stack (splits right) */}
            <div className="absolute inset-0 tarot-riffle-right" style={{ transformStyle: 'preserve-3d' }}>
              {[...Array(8)].map((_, i) => (
                <div
                  key={`r-${i}`}
                  className="absolute rounded-xl md:rounded-2xl border border-amber-500/40 shadow-2xl overflow-hidden"
                  style={{
                    width: '42%',
                    height: '90%',
                    right: '8%',
                    top: '5%',
                    transform: `translate3d(0, ${-i * 1.5}px, ${-i * 2}px)`,
                    zIndex: 10 - i,
                  }}
                >
                  <img src={BACK_IMAGE} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-amber-900/20" />
                </div>
              ))}
            </div>

            {/* Rapid Interlacing Cards Fluttering Into Center (Riffle Waterfall) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
              {[...Array(10)].map((_, i) => {
                const isFromLeft = i % 2 === 0;
                return (
                  <div
                    key={`cascade-${i}`}
                    className="absolute w-28 h-44 rounded-xl border border-purple-400/50 shadow-2xl overflow-hidden tarot-riffle-card"
                    style={{
                      animationDelay: `${0.25 + i * 0.1}s`,
                      ['--fly-start-x' as string]: isFromLeft ? '-90px' : '90px',
                      ['--fly-rot' as string]: isFromLeft ? '-12deg' : '12deg',
                      zIndex: 30 + i,
                    }}
                  >
                    <img src={BACK_IMAGE} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-purple-500/20 to-transparent" />
                  </div>
                );
              })}
            </div>

            {/* Central energy vortex */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-36 h-36 bg-purple-500/25 rounded-full blur-3xl tarot-pulse-glow" />
            </div>
          </div>

          {/* Status feedback */}
          <div className="flex items-center gap-3 text-[#2d1b4e] dark:text-purple-300 font-bold text-sm tracking-wide bg-amber-100/80 dark:bg-purple-950/40 px-5 py-2.5 rounded-full border border-amber-400/40 dark:border-purple-500/30 shadow-md dark:shadow-lg">
            <RefreshCcw className="w-4 h-4 text-purple-600 dark:text-purple-400 animate-spin" />
            <span>{language === 'en' ? 'Interlacing 78 cards of cosmic energy...' : 'Đang đan xen năng lượng 78 lá bài...'}</span>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
         PHASE: SPREAD (3D Celestial Orbit vs Ribbon Spread)
         ════════════════════════════════════════════════════════ */}
      {phase === 'spread' && (
        <div className="relative tarot-fade-in pb-8">

          {viewMode === 'arc' ? (
            /* ── VIEW 1: 3D CELESTIAL SPHERICAL DOME (v3.2.0) ── */
            <CelestialRainbowArcSpread
              deck={deck}
              selectedIndices={selectedIndices}
              drawingIndex={drawingOrbitIndex}
              onCardClick={handleOrbitCardClick}
              onReshuffle={resetSelection}
              language={language}
              getCardColor={getCardColor}
              isMobile={isMobile}
              BACK_IMAGE={BACK_IMAGE}
            />
          ) : (
            /* ── VIEW 2: HORIZONTAL RIBBON SPREAD ── */
            <div className="relative w-full">
              {/* Helper instructions & quick navigation controls */}
              <div className="flex items-center justify-between px-6 md:px-12 mb-3">
                <div className="flex items-center gap-2 text-xs md:text-sm text-[#4a3b68] dark:text-purple-300/70 font-medium">
                  <Hand className="w-4 h-4 text-amber-500 dark:text-amber-400 animate-pulse" />
                  <span>{language === 'en' ? 'Scroll or drag horizontally to browse 78 cards • Tap to select' : 'Cuộn chuột hoặc kéo rê để duyệt 78 lá bài • Nhấp để chọn'}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollRibbon(-400)}
                    className="p-2 rounded-xl bg-amber-100/60 dark:bg-white/5 hover:bg-amber-200/60 dark:hover:bg-white/10 border border-amber-400/30 dark:border-white/10 text-[#2d1b4e] dark:text-purple-300 hover:text-purple-700 dark:hover:text-white transition-colors cursor-pointer"
                    title="Scroll Left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollRibbon(400)}
                    className="p-2 rounded-xl bg-amber-100/60 dark:bg-white/5 hover:bg-amber-200/60 dark:hover:bg-white/10 border border-amber-400/30 dark:border-white/10 text-[#2d1b4e] dark:text-purple-300 hover:text-purple-700 dark:hover:text-white transition-colors cursor-pointer"
                    title="Scroll Right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={resetSelection}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100/60 dark:bg-white/5 hover:bg-purple-100 dark:hover:bg-purple-600/20 border border-amber-400/30 dark:border-white/10 hover:border-purple-500/40 text-xs font-bold text-[#2d1b4e] dark:text-purple-300/80 hover:text-purple-700 dark:hover:text-purple-200 transition-colors ml-2 cursor-pointer"
                  >
                    <RefreshCcw className="w-3.5 h-3.5" />
                    {t('btnReshuffle')}
                  </button>
                </div>
              </div>

              {/* Ribbon Viewport with Left/Right Gradient Fade Masks */}
              <div className="relative w-full">
                {/* Left fade mask */}
                <div className="absolute left-0 inset-y-0 w-12 md:w-28 bg-gradient-to-r from-[#f8f6f0] via-[#f8f6f0]/80 dark:from-[#0d0d16] dark:via-[#0d0d16]/80 to-transparent pointer-events-none z-30" />
                {/* Right fade mask */}
                <div className="absolute right-0 inset-y-0 w-12 md:w-28 bg-gradient-to-l from-[#f8f6f0] via-[#f8f6f0]/80 dark:from-[#0d0d16] dark:via-[#0d0d16]/80 to-transparent pointer-events-none z-30" />

                {/* Scrollable Container (Drag-to-Scroll + Wheel support) */}
                <div
                  ref={ribbonRef}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseLeave}
                  onWheel={handleWheel}
                  className="w-full overflow-x-auto overflow-y-hidden select-none cursor-grab active:cursor-grabbing py-12 px-8 md:px-20 tarot-ribbon-scroll"
                  style={{
                    WebkitOverflowScrolling: 'touch',
                    scrollbarWidth: 'thin',
                  }}
                >
                  {/* Flex Ribbon of 78 Cards */}
                  <div
                    className="inline-flex items-center pl-8 pr-32 py-4"
                    style={{ minWidth: 'max-content' }}
                  >
                    {deck && Array.isArray(deck) && deck.map((card, index) => {
                      const isSelected = selectedIndices.includes(index);
                      const isHoverFlipping = isFlipping === index;
                      const cardColor = getCardColor(index);

                      return (
                        <div
                          key={card?.name ? `${card.name}-${index}` : index}
                          onClick={() => handleCardClick(index)}
                          className={`relative touch-manipulation transition-all duration-300 select-none
                            ${index > 0 ? '-ml-12 md:-ml-14' : ''}
                            ${isSelected ? 'opacity-0 pointer-events-none scale-50' : 'opacity-100'}
                            tarot-ribbon-card
                          `}
                          style={{
                            zIndex: isSelected ? 0 : (isHoverFlipping ? 300 : 10 + index),
                            willChange: 'transform, opacity',
                          }}
                        >
                          {/* Card Outer Card Frame (Dimensions: ~96-112px x ~148-172px) */}
                          <div
                            className="relative w-24 h-36 md:w-28 md:h-44 rounded-xl md:rounded-2xl overflow-hidden border border-purple-500/30 bg-[#0d0d16] shadow-[0_8px_20px_rgba(0,0,0,0.6)] transition-all duration-300 tarot-card-surface"
                            style={{
                              transformStyle: 'preserve-3d',
                            }}
                          >
                            {/* Card Back Graphic */}
                            <img
                              src={BACK_IMAGE}
                              alt="Tarot Back"
                              className="w-full h-full object-cover pointer-events-none"
                              loading="lazy"
                              decoding="async"
                            />

                            {/* Subtle Card Dark Edge Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30 pointer-events-none" />

                            {/* Hover Aura Glow (Hidden by default, shown on card hover) */}
                            <div
                              className="absolute -inset-1 rounded-2xl opacity-0 blur-md tarot-ribbon-aura transition-opacity duration-300 pointer-events-none"
                              style={{ background: `radial-gradient(circle, ${cardColor}, transparent 70%)` }}
                            />

                            {/* Hover Shimmer Light Sweep */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full tarot-ribbon-sweep pointer-events-none" />

                            {/* Bottom Index Tag (Mini subtle number) */}
                            <div className="absolute bottom-1 right-1.5 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-mono text-purple-300/50 pointer-events-none">
                              {index + 1}
                            </div>
                          </div>

                          {/* Sparkle burst when picked */}
                          {isHoverFlipping && (
                            <div className="absolute inset-0 bg-amber-400/40 rounded-xl md:rounded-2xl animate-ping pointer-events-none" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Quick Reshuffle button at bottom of ribbon */}
              <div className="flex justify-center pt-2">
                <button
                  onClick={resetSelection}
                  className="group flex items-center gap-2 px-6 py-2.5 bg-amber-100/60 dark:bg-white/5 hover:bg-purple-100 dark:hover:bg-purple-600/20 border border-amber-400/30 dark:border-white/10 hover:border-purple-500/40 rounded-2xl text-xs font-bold text-[#2d1b4e] dark:text-purple-300/80 hover:text-purple-700 dark:hover:text-purple-200 transition-all duration-300 active:scale-95 touch-manipulation cursor-pointer"
                >
                  <RefreshCcw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-700" />
                  {t('btnReshuffle')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
         PHASE: COMPLETE (Context Form & Submit Section — only after all 3 cards revealed)
         ════════════════════════════════════════════════════════ */}
      {phase === 'complete' && allRevealed && (
        <form onSubmit={handleSubmit} className="space-y-8 p-4 sm:p-6 md:p-12 tarot-fade-in border-t border-black/10 dark:border-purple-500/20 bg-white/65 dark:bg-[#0b0a14]/60 backdrop-blur-md">

          {/* Option to re-pick cards */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetSelection}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100/60 dark:bg-white/5 hover:bg-purple-100 dark:hover:bg-purple-600/20 border border-amber-400/30 dark:border-white/10 text-xs font-bold text-[#2d1b4e] dark:text-purple-300/80 hover:text-purple-700 dark:hover:text-purple-200 transition-colors cursor-pointer"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              {language === 'en' ? 'Choose other cards' : 'Chọn lại bài khác'}
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-8 md:gap-12">
            <div>
              <label className="block text-xs font-black text-purple-600 dark:text-purple-400 uppercase tracking-[0.2em] mb-4 ml-1 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,1)]" />
                {t('domain')}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {fields.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedField(f.id)}
                    className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl border transition-all duration-300 ${
                      selectedField === f.id
                        ? 'bg-purple-600 border-purple-400 text-white shadow-[0_0_25px_rgba(168,85,247,0.4)] scale-[1.02]'
                        : 'bg-amber-50/70 dark:bg-black/40 border-amber-400/20 dark:border-white/5 text-[#4a3b68] dark:text-gray-400 hover:border-amber-400/50 hover:text-[#1e1435] dark:hover:text-gray-200'
                    }`}
                  >
                    <span className={selectedField === f.id ? 'text-white' : 'text-purple-600/70 dark:text-purple-500/50'}>{f.icon}</span>
                    <span className="text-sm font-bold tracking-tight">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-purple-600 dark:text-purple-400 uppercase tracking-[0.2em] mb-4 ml-1 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,1)]" />
                {t('contextLabel')}
              </label>
              <textarea
                value={context}
                maxLength={MAX_QUESTION_LENGTH}
                onChange={(e) => setContext(e.target.value)}
                rows={4}
                placeholder={t('contextPlaceholder')}
                className="w-full px-6 py-5 rounded-2xl bg-amber-50/50 dark:bg-black/40 border border-amber-400/30 dark:border-white/5 text-[#1e1435] dark:text-gray-100 placeholder-[#7a6b98] dark:placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500/40 transition-all resize-none shadow-inner font-medium leading-relaxed"
              />
            </div>
          </div>

          {/* BYOK Section */}
          <div className="p-6 md:p-8 rounded-[2rem] bg-amber-50/60 dark:bg-black/40 border border-amber-400/30 dark:border-white/10 shadow-inner">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <label className="text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                {t('energySource')}
              </label>
              <div className="flex p-1 bg-white/40 dark:bg-white/5 rounded-xl border border-amber-400/30 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setKeyMode('system')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    keyMode === 'system'
                      ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                      : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  {language === 'en' ? 'Tarot Energy' : 'Năng Lượng Tarot Talk'}
                </button>
                <button
                  type="button"
                  onClick={() => setKeyMode('custom')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    keyMode === 'custom'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                      : 'text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <Key className="w-3.5 h-3.5" />
                  {language === 'en' ? 'Personal Key (BYOK)' : 'Key Cá Nhân (Miễn Phí)'}
                </button>
              </div>
            </div>

            {keyMode === 'system' ? (
              <div className="text-xs text-[#5a4878] dark:text-gray-400 flex items-center gap-2 bg-purple-100/60 dark:bg-purple-950/20 border border-purple-400/30 dark:border-purple-500/20 px-4 py-3 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>
                  {language === 'en'
                    ? 'Uses your account token balance. System automatically coordinates optimal AI.'
                    : 'Sử dụng số dư token tài khoản của bạn. Hệ thống tự động điều phối AI tối ưu nhất.'}
                </span>
              </div>
            ) : (
              <div className="space-y-4 tarot-fade-in">
                <div className="flex flex-wrap items-center gap-2 bg-emerald-100/70 dark:bg-emerald-950/30 border border-emerald-400/40 dark:border-emerald-500/30 px-4 py-2.5 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500 text-black uppercase tracking-wider">
                    {language === 'en' ? '100% Free' : 'Miễn phí 100%'}
                  </span>
                  <span>
                    {language === 'en'
                      ? 'Does not consume account tokens. Keys stored locally in your browser.'
                      : 'Không tiêu tốn năng lượng tài khoản. Dữ liệu key chỉ lưu tại trình duyệt của bạn.'}
                  </span>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-[11px] font-bold text-[#4a3b68] dark:text-gray-400 mb-2">
                      {language === 'en' ? 'AI Provider' : 'Nhà cung cấp AI'}
                    </label>
                    <select
                      value={customProvider}
                      onChange={(e) => handleProviderChange(e.target.value as 'gemini' | 'openai' | 'deepseek')}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-black/60 border border-amber-400/30 dark:border-white/10 text-[#1e1435] dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    >
                      <option value="gemini">Google Gemini (2.5 Flash Lite)</option>
                      <option value="openai">OpenAI (GPT-4o Mini)</option>
                      <option value="deepseek">DeepSeek (deepseek-chat)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[11px] font-bold text-[#4a3b68] dark:text-gray-400">
                        {customProvider === 'gemini'
                          ? 'Gemini API Key (AQ... hoặc AIzaSy...)'
                          : customProvider === 'deepseek'
                          ? 'DeepSeek API Key (sk-...)'
                          : 'OpenAI API Key (sk-...)'}
                      </label>
                      {customProvider === 'gemini' && (
                        <a
                          href="https://aistudio.google.com/"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                        >
                          {language === 'en' ? 'Get free key at Google AI Studio ↗' : 'Lấy key Free tại Google AI Studio ↗'}
                        </a>
                      )}
                    </div>

                    <div className="relative">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={customApiKey}
                        onChange={(e) => handleApiKeyChange(e.target.value)}
                        placeholder={language === 'en' ? 'Paste your API Key here...' : (customProvider === 'gemini' ? 'Dán mã Gemini API Key tại đây...' : 'Dán mã sk-... tại đây...')}
                        className="w-full pl-4 pr-12 py-3 rounded-xl bg-white dark:bg-black/60 border border-amber-400/30 dark:border-white/10 text-[#1e1435] dark:text-white text-xs font-mono placeholder-[#7a6b98] dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black dark:hover:text-white p-1 cursor-pointer"
                        title={showApiKey ? 'Hide' : 'Show'}
                      >
                        {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading || !allRevealed}
            className={`w-full min-h-[52px] relative overflow-hidden group py-5 sm:py-6 md:py-7 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 text-white font-black rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-700 disabled:opacity-20 disabled:grayscale disabled:cursor-not-allowed hover:shadow-purple-500/50 hover:-translate-y-1 active:scale-[0.98] cursor-pointer ${
              allRevealed && !isLoading
                ? 'animate-pulse ring-4 ring-amber-400/70 shadow-[0_0_40px_rgba(234,179,8,0.7),0_0_60px_rgba(168,85,247,0.5)]'
                : ''
            }`}
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
            <div className="relative flex items-center justify-center gap-4 md:gap-6 text-xl md:text-2xl tracking-tighter">
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-white"></div>
                  {language === 'en' ? 'The cosmos is answering...' : 'Vũ trụ đang đáp lời...'}
                </>
              ) : (
                <>
                  {t('btnRevealDestiny')}
                  <Sparkles className="w-7 h-7 group-hover:rotate-90 transition-transform" />
                </>
              )}
            </div>
          </button>
        </form>
      )}

      {/* ════════════════════════════════════════════════════════
         EMBEDDED CSS: 60 FPS GPU-ACCELERATED ANIMATIONS
         ════════════════════════════════════════════════════════ */}
      <style>{`
        /* ── Base Fade In ── */
        .tarot-fade-in {
          animation: tarotFadeIn 0.5s ease-out both;
        }
        @keyframes tarotFadeIn {
          from { opacity: 0; transform: translate3d(0, 10px, 0); }
          to   { opacity: 1; transform: translate3d(0, 0, 0); }
        }

        /* ── Slow spin for sparkles ── */
        .tarot-spin-slow {
          animation: tarotSpinSlow 15s linear infinite;
        }
        @keyframes tarotSpinSlow {
          to { transform: rotate(360deg); }
        }

        /* ── Pulse Glow ── */
        .tarot-pulse-glow {
          animation: tarotPulseGlow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes tarotPulseGlow {
          0%, 100% { opacity: 0.25; transform: scale(1); }
          50%      { opacity: 0.65; transform: scale(1.12); }
        }

        /* ── 3D Deck Idle Breathe ── */
        .tarot-deck-breathe {
          animation: tarotDeckBreathe 4s ease-in-out infinite;
        }
        @keyframes tarotDeckBreathe {
          0%, 100% { transform: translate3d(0, 0, 0) rotateX(6deg); }
          50%      { transform: translate3d(0, -8px, 0) rotateX(9deg); }
        }

        /* ── Riffle Shuffle Animations (60 FPS GPU) ── */
        .tarot-riffle-left {
          animation: tarotRiffleSplitLeft 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
          will-change: transform;
        }
        @keyframes tarotRiffleSplitLeft {
          0%   { transform: translate3d(0, 0, 0) rotateZ(0deg); }
          25%  { transform: translate3d(-105px, 0, 0) rotateZ(-15deg); }
          45%  { transform: translate3d(-85px, -15px, 0) rotateZ(-12deg); }
          75%  { transform: translate3d(-30px, -5px, 0) rotateZ(-4deg); }
          100% { transform: translate3d(0, 0, 0) rotateZ(0deg); }
        }

        .tarot-riffle-right {
          animation: tarotRiffleSplitRight 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
          will-change: transform;
        }
        @keyframes tarotRiffleSplitRight {
          0%   { transform: translate3d(0, 0, 0) rotateZ(0deg); }
          25%  { transform: translate3d(105px, 0, 0) rotateZ(15deg); }
          45%  { transform: translate3d(85px, -15px, 0) rotateZ(12deg); }
          75%  { transform: translate3d(30px, -5px, 0) rotateZ(4deg); }
          100% { transform: translate3d(0, 0, 0) rotateZ(0deg); }
        }

        .tarot-riffle-card {
          animation: tarotRiffleCardInterlace 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) both;
          will-change: transform, opacity;
        }
        @keyframes tarotRiffleCardInterlace {
          0% {
            opacity: 0;
            transform: translate3d(var(--fly-start-x), -35px, 0) rotateZ(var(--fly-rot)) scale(1.05);
          }
          60% {
            opacity: 1;
            transform: translate3d(calc(var(--fly-start-x) * 0.2), -10px, 0) rotateZ(calc(var(--fly-rot) * 0.3)) scale(1.02);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) rotateZ(0deg) scale(1);
          }
        }

        /* ── Particles ── */
        .tarot-particle {
          animation: tarotParticle 1.4s ease-in-out infinite;
          opacity: 0;
        }
        @keyframes tarotParticle {
          0%   { opacity: 0; transform: translate3d(0, 0, 0) scale(0.4); }
          50%  { opacity: 0.85; transform: translate3d(0, -35px, 0) scale(1); }
          100% { opacity: 0; transform: translate3d(0, -70px, 0) scale(0.3); }
        }

        /* ── Horizontal Ribbon Card Hover Interaction ── */
        .tarot-ribbon-card {
          cursor: pointer;
          transform: translate3d(0, 0, 0);
          transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), z-index 0s;
        }

        .tarot-ribbon-card:hover {
          transform: translate3d(0, -35px, 0) scale(1.08) !important;
          z-index: 150 !important;
        }

        .tarot-ribbon-card:hover .tarot-card-surface {
          border-color: rgba(245, 158, 11, 0.8) !important;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.8),
                      0 0 25px rgba(168, 85, 247, 0.7),
                      0 0 45px rgba(245, 158, 11, 0.4) !important;
        }

        .tarot-ribbon-card:hover .tarot-ribbon-aura {
          opacity: 1 !important;
        }

        .tarot-ribbon-card:hover .tarot-ribbon-sweep {
          animation: tarotRibbonSweep 0.9s ease-out;
        }

        @keyframes tarotRibbonSweep {
          from { transform: translate3d(-100%, 0, 0) skewX(-20deg); }
          to   { transform: translate3d(200%, 0, 0) skewX(-20deg); }
        }

        /* ── Slot Arrive (Picked Card Flies Up) ── */
        .tarot-slot-arrive {
          animation: tarotSlotArrive 0.65s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
        }
        @keyframes tarotSlotArrive {
          from {
            opacity: 0;
            transform: translate3d(0, 50px, 0) scale(0.6) rotateZ(12deg);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1) rotateZ(0deg);
          }
        }

        /* ── Selected Card Shimmer ── */
        .tarot-shimmer {
          background: linear-gradient(
            105deg,
            transparent 40%,
            rgba(255, 255, 255, 0.08) 45%,
            rgba(255, 255, 255, 0.16) 50%,
            rgba(255, 255, 255, 0.08) 55%,
            transparent 60%
          );
          background-size: 200% 100%;
          animation: tarotShimmer 3s ease-in-out infinite;
        }
        @keyframes tarotShimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* ── Ribbon Scrollbar Styling ── */
        .tarot-ribbon-scroll::-webkit-scrollbar {
          height: 6px;
        }
        .tarot-ribbon-scroll::-webkit-scrollbar-track {
          background: rgba(13, 13, 22, 0.5);
          border-radius: 9999px;
          margin: 0 40px;
        }
        .tarot-ribbon-scroll::-webkit-scrollbar-thumb {
          background: linear-gradient(to right, #7c3aed, #ec4899);
          border-radius: 9999px;
          box-shadow: 0 0 10px rgba(168, 85, 247, 0.5);
        }
        .tarot-ribbon-scroll::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to right, #9333ea, #f43f5e);
        }

        /* ── Title font ── */
        .font-title {
          font-family: 'Outfit', sans-serif;
        }

        /* ── 4-Row Matrix with Holographic Hover & Cosmic Arc Trajectory (v2.8.3) ── */
        .tarot-matrix-card {
          will-change: transform;
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
          transition: box-shadow 0.28s ease, border-color 0.28s ease;
        }

        .tarot-matrix-card:hover {
          border-color: rgba(251, 191, 36, 1) !important;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.8),
                      0 0 25px rgba(234, 179, 8, 0.65),
                      0 0 40px rgba(168, 85, 247, 0.45) !important;
          z-index: 50 !important;
        }

        .card-sheen {
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: linear-gradient(
            105deg,
            transparent 20%,
            rgba(255, 215, 0, 0.28) 45%,
            rgba(236, 72, 153, 0.32) 50%,
            rgba(168, 85, 247, 0.28) 55%,
            transparent 80%
          );
          transform: translateX(-100%);
          transition: transform 0.65s cubic-bezier(0.2, 0.8, 0.2, 1);
          pointer-events: none;
          z-index: 10;
        }

        .tarot-matrix-card:hover .card-sheen {
          transform: translateX(100%);
        }

        @keyframes shockwavePulse {
          0% {
            transform: scale(0.8);
            opacity: 1;
            border: 2px solid rgba(251, 191, 36, 1);
            box-shadow: 0 0 15px rgba(251, 191, 36, 0.9), 0 0 25px rgba(168, 85, 247, 0.7);
          }
          100% {
            transform: scale(2.3);
            opacity: 0;
            border: 1px solid rgba(168, 85, 247, 0);
            box-shadow: 0 0 40px rgba(168, 85, 247, 0);
          }
        }

        .animate-shockwave-pulse {
          animation: shockwavePulse 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @keyframes cosmicArcFlight {
          0% {
            transform: translate3d(0, 0, 0) scale(1) rotateZ(0deg);
            opacity: 1;
            filter: brightness(1);
          }
          30% {
            transform: translate3d(0, -45px, 60px) scale(1.25) rotateZ(-3deg);
            opacity: 1;
            filter: brightness(1.7) drop-shadow(0 0 30px rgba(245, 158, 11, 0.95));
          }
          65% {
            transform: translate3d(0, -120px, 110px) scale(1.1) rotateZ(4deg);
            opacity: 0.92;
            filter: brightness(2.2) drop-shadow(0 0 50px rgba(168, 85, 247, 1));
          }
          100% {
            transform: translate3d(0, -220px, 160px) scale(0.3) rotateZ(-6deg);
            opacity: 0;
            filter: brightness(2.8) drop-shadow(0 0 70px rgba(251, 191, 36, 1));
          }
        }

        .animate-cosmic-arc {
          animation: cosmicArcFlight 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards !important;
          pointer-events: none !important;
        }

        .animate-matrix-ascend {
          animation: cosmicArcFlight 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards !important;
          pointer-events: none !important;
        }

        @keyframes slotLandingPulse {
          0% {
            transform: scale(0.92);
            box-shadow: 0 0 0 0 rgba(234, 179, 8, 0.8), 0 0 0 0 rgba(168, 85, 247, 0.6);
          }
          50% {
            transform: scale(1.06);
            box-shadow: 0 0 35px 10px rgba(234, 179, 8, 0.9), 0 0 60px 20px rgba(168, 85, 247, 0.7);
          }
          100% {
            transform: scale(1);
            box-shadow: 0 0 30px rgba(168, 85, 247, 0.5);
          }
        }

        .tarot-slot-arrive {
          animation: slotLandingPulse 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        /* ── 3D Celestial Orbit & Vortex (Legacy/Fallback) ── */
        .tarot-orbit-stage {
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
          will-change: transform;
        }

        .tarot-orbit-card {
          will-change: transform, opacity;
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
          cursor: pointer;
        }

        .tarot-orbit-card-inner {
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
          transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.28s ease, border-color 0.28s ease;
        }

        .tarot-orbit-card:hover .tarot-orbit-card-inner {
          transform: translate3d(0, -22px, 35px) scale(1.14) !important;
          border-color: rgba(245, 158, 11, 0.9) !important;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.9),
                      0 0 25px rgba(168, 85, 247, 0.8),
                      0 0 45px rgba(245, 158, 11, 0.5) !important;
        }

        .tarot-orbit-card:hover .tarot-orbit-aura {
          opacity: 1 !important;
        }

        @keyframes celestialCardAscend {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
            opacity: 1;
            filter: brightness(1);
          }
          45% {
            transform: translate3d(0, -90px, 90px) scale(1.3);
            opacity: 0.95;
            filter: brightness(1.7) drop-shadow(0 0 35px rgba(245, 158, 11, 0.95));
          }
          100% {
            transform: translate3d(0, -220px, 160px) scale(0.4);
            opacity: 0;
            filter: brightness(2.2) drop-shadow(0 0 65px rgba(168, 85, 247, 1));
          }
        }

        .animate-orbit-ascend {
          animation: celestialCardAscend 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
          pointer-events: none !important;
        }

        @keyframes celestialCardFloatWave {
          0%, 100% {
            transform: translate3d(0, 0, 0) rotateZ(0deg);
          }
          50% {
            transform: translate3d(0, -10px, 0) rotateZ(1deg);
          }
        }

        .animate-orbit-float {
          animation: celestialCardFloatWave 3.8s ease-in-out infinite;
        }

        @keyframes celestialCoreBreathe {
          0%, 100% {
            transform: scale(0.92);
            opacity: 0.35;
            filter: blur(25px);
          }
          50% {
            transform: scale(1.18);
            opacity: 0.75;
            filter: blur(40px);
          }
        }

        .animate-core-breathe {
          animation: celestialCoreBreathe 4.5s ease-in-out infinite;
        }

        @keyframes groundRuneSpin {
          from {
            transform: rotateX(82deg) rotateZ(0deg);
          }
          to {
            transform: rotateX(82deg) rotateZ(360deg);
          }
        }

        .animate-ground-rune {
          animation: groundRuneSpin 45s linear infinite;
        }

        @keyframes orbitStarPulse {
          0%, 100% {
            opacity: 0.5;
            transform: scale(1) rotate(0deg);
          }
          50% {
            opacity: 1;
            transform: scale(1.1) rotate(180deg);
          }
        }

        .animate-star-pulse {
          animation: orbitStarPulse 12s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default TarotReadingForm;
