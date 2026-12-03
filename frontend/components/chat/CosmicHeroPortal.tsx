import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Hand, Compass, Moon, Star, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { API_ROOT } from '../../api';

interface CosmicHeroPortalProps {
  onStart: () => void;
}

// 12 Zodiac signs with glyphs and English names
const ZODIAC_SIGNS = [
  { glyph: '♈', name: 'Aries' },
  { glyph: '♉', name: 'Taurus' },
  { glyph: '♊', name: 'Gemini' },
  { glyph: '♋', name: 'Cancer' },
  { glyph: '♌', name: 'Leo' },
  { glyph: '♍', name: 'Virgo' },
  { glyph: '♎', name: 'Libra' },
  { glyph: '♏', name: 'Scorpio' },
  { glyph: '♐', name: 'Sagittarius' },
  { glyph: '♑', name: 'Capricorn' },
  { glyph: '♒', name: 'Aquarius' },
  { glyph: '♓', name: 'Pisces' },
];

export const CosmicHeroPortal: React.FC<CosmicHeroPortalProps> = ({ onStart }) => {
  const { t, language } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const BACK_IMAGE = `${API_ROOT}/tarot/mat_sau.png`;
  const [isHoveringCards, setIsHoveringCards] = useState(false);

  // ── Starfield Canvas Animation (60 FPS, Zero CPU spikes) ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 650);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle definition
    interface StarParticle {
      x: number;
      y: number;
      radius: number;
      vx: number;
      vy: number;
      color: string;
      alpha: number;
      alphaSpeed: number;
    }

    const starColors = ['#fef08a', '#c084fc', '#f472b6', '#ffffff', '#67e8f9'];
    const starsCount = Math.min(Math.floor((width * height) / 5000), 110);
    const stars: StarParticle[] = [];

    for (let i = 0; i < starsCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        color: starColors[Math.floor(Math.random() * starColors.length)],
        alpha: Math.random() * 0.8 + 0.2,
        alphaSpeed: Math.random() * 0.02 + 0.008,
      });
    }

    let time = 0;
    const render = () => {
      time += 0.03;
      ctx.clearRect(0, 0, width, height);

      // Draw faint celestial grid line
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.03)';
      ctx.lineWidth = 1;

      // Draw each star
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.x += star.vx;
        star.y += star.vy;

        // Wrap around bounds
        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;

        // Twinkle effect
        const currentAlpha = Math.abs(Math.sin(time * star.alphaSpeed * 10 + i)) * 0.7 + 0.2;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = currentAlpha;
        ctx.shadowColor = star.color;
        ctx.shadowBlur = star.radius * 3;
        ctx.fill();
      }

      ctx.globalAlpha = 1.0;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full max-w-4xl mx-auto py-6 sm:py-10 md:py-16 px-3.5 sm:px-6 md:px-8 text-center rounded-[2rem] sm:rounded-[3rem] bg-white/75 dark:bg-[#0c0a17]/65 backdrop-blur-2xl border border-amber-500/25 dark:border-purple-500/20 shadow-[0_20px_60px_rgba(180,140,80,0.15)] dark:shadow-[0_0_100px_rgba(147,51,234,0.18)] tarot-fade-in overflow-hidden select-none">
      
      {/* ── Background Canvas Starfield ── */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* ── Nebula Glow Clouds (Dual Ambiance) ── */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-purple-600/20 dark:bg-purple-800/25 blur-[120px] animate-pulse" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-500/15 dark:bg-amber-600/20 blur-[130px] animate-pulse delay-700" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-pink-500/10 dark:bg-pink-900/15 blur-[140px] pointer-events-none" />
      </div>

      {/* ── CONTENT CONTAINER ── */}
      <div className="relative z-10 flex flex-col items-center">

        {/* ── Visual Centerpiece: Zodiac Astral Ring + Levitating 3D Tarot Cards ── */}
        <div
          className="relative w-60 h-60 sm:w-72 sm:h-72 md:w-[350px] md:h-[350px] flex items-center justify-center my-1 sm:my-2 [perspective:1000px] cursor-pointer group"
          onMouseEnter={() => setIsHoveringCards(true)}
          onMouseLeave={() => setIsHoveringCards(false)}
          onClick={onStart}
          title={language === 'en' ? 'Click to Begin Reading' : 'Bấm để bắt đầu trải bài'}
        >
          {/* Outer Zodiac Astral Ring (Rotates 360 deg over 60s) */}
          <div className="absolute inset-0 rounded-full border border-purple-400/20 dark:border-purple-500/30 cosmic-zodiac-ring pointer-events-none">
            {/* 12 Zodiac Glyphs positioned on the perimeter */}
            {ZODIAC_SIGNS.map((sign, idx) => {
              const angle = (idx * 360) / 12;
              return (
                <div
                  key={sign.name}
                  className="absolute top-1/2 left-1/2 w-7 h-7 -ml-3.5 -mt-3.5 flex items-center justify-center text-xs md:text-sm font-serif text-purple-700/60 dark:text-purple-300/60 select-none pointer-events-auto"
                  style={{
                    transform: `rotate(${angle}deg) translateY(calc(-1 * var(--zodiac-radius, 134px))) rotate(-${angle}deg)`,
                  }}
                >
                  <span className="hover:scale-125 hover:text-amber-400 transition-all">
                    {sign.glyph}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Inner Astral Wheel (Counter-rotates) */}
          <div className="absolute inset-6 rounded-full border border-dashed border-amber-500/25 dark:border-amber-400/30 cosmic-astral-inner pointer-events-none" />
          
          {/* Subtle Dotted Compass Ring */}
          <div className="absolute inset-14 rounded-full border border-dotted border-purple-400/30 dark:border-purple-300/30 pointer-events-none" />

          {/* Central Pulsating Halo Behind Cards */}
          <div className="absolute w-40 h-40 rounded-full bg-gradient-to-tr from-purple-600/30 via-pink-500/25 to-amber-400/30 blur-2xl animate-pulse pointer-events-none" />

          {/* ── 3 Levitating 3D Tarot Cards (Container centered with z-20) ── */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <div className="relative flex items-center justify-center w-full h-full [perspective:1000px] [transform-style:preserve-3d]">
              
              {/* Card Left: Past (Angled left) */}
              <div
                className={`
                  absolute w-[68px] h-[110px] md:w-[110px] md:h-[176px] rounded-2xl overflow-hidden border border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.3)] bg-gradient-to-br from-[#1a0b36] via-[#120824] to-[#080314]
                  transition-all duration-700 ease-out will-change-transform cosmic-levitate-left pointer-events-auto
                  ${isHoveringCards 
                    ? '-translate-x-12 md:-translate-x-24 -translate-y-2 -rotate-[16deg] md:-rotate-[20deg] scale-105 shadow-purple-500/50' 
                    : '-translate-x-7 md:-translate-x-14 rotate-[-12deg] md:rotate-[-16deg] scale-95 shadow-black/70'
                  }
                `}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Fallback Sacred Geometry & Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#1e0d38] via-[#100624] to-[#070212] flex flex-col items-center justify-center p-1.5 pointer-events-none">
                  <div className="w-full h-full border border-purple-400/30 rounded-xl relative flex items-center justify-center">
                    <div className="absolute inset-1 border border-purple-500/20 rounded-lg" />
                    <Sparkles className="w-4 h-4 text-purple-400/60" />
                  </div>
                </div>

                <img
                  src="/tarot/mat_sau.png"
                  alt="Mystical Card Left"
                  className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105 z-10"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallback) {
                      target.dataset.fallback = 'true';
                      target.src = `${API_ROOT}/tarot/mat_sau.png`;
                    } else {
                      target.style.display = 'none';
                    }
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-purple-950/70 via-transparent to-transparent z-20 pointer-events-none" />
              </div>

              {/* Card Right: Future (Angled right) */}
              <div
                className={`
                  absolute w-[68px] h-[110px] md:w-[110px] md:h-[176px] rounded-2xl overflow-hidden border border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.3)] bg-gradient-to-br from-[#26103b] via-[#160829] to-[#090317]
                  transition-all duration-700 ease-out will-change-transform cosmic-levitate-right pointer-events-auto
                  ${isHoveringCards 
                    ? 'translate-x-12 md:translate-x-24 -translate-y-2 rotate-[16deg] md:rotate-[20deg] scale-105 shadow-amber-500/50' 
                    : 'translate-x-7 md:translate-x-14 rotate-[12deg] md:rotate-[16deg] scale-95 shadow-black/70'
                  }
                `}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Fallback Sacred Geometry & Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#26103b] via-[#160829] to-[#090317] flex flex-col items-center justify-center p-1.5 pointer-events-none">
                  <div className="w-full h-full border border-amber-400/30 rounded-xl relative flex items-center justify-center">
                    <div className="absolute inset-1 border border-amber-500/20 rounded-lg" />
                    <Sparkles className="w-4 h-4 text-amber-400/60" />
                  </div>
                </div>

                <img
                  src="/tarot/mat_sau.png"
                  alt="Mystical Card Right"
                  className="absolute inset-0 w-full h-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105 z-10"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallback) {
                      target.dataset.fallback = 'true';
                      target.src = `${API_ROOT}/tarot/mat_sau.png`;
                    } else {
                      target.style.display = 'none';
                    }
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-amber-950/70 via-transparent to-transparent z-20 pointer-events-none" />
              </div>

              {/* Card Center: Present (Dominant, Center, Frontmost) */}
              <div
                className={`
                  relative z-30 w-[76px] h-[122px] md:w-[118px] md:h-[188px] rounded-2xl overflow-hidden border-2 border-amber-400 dark:border-amber-300 shadow-[0_0_30px_rgba(234,179,8,0.6)] bg-gradient-to-br from-[#2a134a] via-[#1a0933] to-[#0c041c]
                  transition-all duration-700 ease-out will-change-transform cosmic-levitate-center pointer-events-auto
                  ${isHoveringCards 
                    ? '-translate-y-4 md:-translate-y-7 scale-110 shadow-[0_0_45px_rgba(245,158,11,0.85)]' 
                    : '-translate-y-1 md:-translate-y-2 scale-105 shadow-[0_0_25px_rgba(234,179,8,0.5)]'
                  }
                `}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Fallback Sacred Geometry & Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#2a134a] via-[#1a0933] to-[#0c041c] flex flex-col items-center justify-center p-1.5 pointer-events-none">
                  <div className="w-full h-full border-2 border-amber-400/50 rounded-xl relative flex items-center justify-center">
                    <div className="absolute inset-1 border border-purple-400/30 rounded-lg" />
                    <div className="w-8 h-8 rounded-full border border-amber-400/60 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    </div>
                  </div>
                </div>

                <img
                  src="/tarot/mat_sau.png"
                  alt="Mystical Card Center"
                  className="absolute inset-0 w-full h-full object-cover opacity-95 transition-transform duration-500 group-hover:scale-105 z-10"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallback) {
                      target.dataset.fallback = 'true';
                      target.src = `${API_ROOT}/tarot/mat_sau.png`;
                    } else {
                      target.style.display = 'none';
                    }
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-amber-950/50 via-transparent to-purple-950/30 z-20 pointer-events-none" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                  <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-amber-300 animate-pulse drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]" />
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* ── Title & Cosmic Typography ── */}
        <div className="mt-4 sm:mt-6 md:mt-8 space-y-2.5 sm:space-y-3 max-w-xl px-1 sm:px-2">
          {/* Subtitle Badge */}
          <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-purple-500/10 dark:bg-white/5 border border-purple-400/30 dark:border-purple-500/30 backdrop-blur-md max-w-full">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 animate-pulse shrink-0" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.12em] sm:tracking-[0.2em] leading-snug text-center bg-gradient-to-r from-purple-700 to-amber-700 dark:from-purple-300 dark:to-amber-300 bg-clip-text text-transparent">
              {language === 'en'
                ? 'TOUCH YOUR DESTINY • REVEAL COSMIC WHISPERS'
                : 'CHẠM TAY VÀO ĐỊNH MỆNH • KHÁM PHÁ THÔNG ĐIỆP VŨ TRỤ'}
            </span>
          </div>

          {/* Majestic Hero Title */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-none">
            <span className="bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500 dark:from-amber-200 dark:via-pink-300 dark:to-purple-300 bg-clip-text text-transparent drop-shadow-sm font-title">
              TAROT TALK
            </span>
          </h1>

          {/* Evocative Description */}
          <p className="text-xs sm:text-sm md:text-base text-[#4a3b68] dark:text-purple-200/70 font-medium leading-relaxed max-w-lg mx-auto">
            {language === 'en'
              ? 'Allow the cosmos to guide your spirit through 78 mystical cards. Decode the past, illuminate the present, and embrace the future.'
              : 'Hãy để vũ trụ dẫn lối cho tâm hồn bạn thông qua 78 lá bài huyền bí. Giải mã quá khứ, thấu tỏ hiện tại và đón nhận tương lai.'}
          </p>
        </div>

        {/* ── CTA Button with Animated Border Glow ── */}
        <div className="mt-5 sm:mt-8 md:mt-10">
          <button
            type="button"
            onClick={onStart}
            className="group relative inline-flex items-center justify-center p-[2px] rounded-2xl overflow-hidden font-bold transition-all duration-500 hover:scale-105 active:scale-95 shadow-[0_15px_40px_rgba(168,85,247,0.35)] dark:shadow-[0_15px_50px_rgba(168,85,247,0.45)] hover:shadow-purple-500/60 cursor-pointer"
          >
            {/* Animated Conic Gradient Border Glow */}
            <span className="absolute inset-0 bg-[conic-gradient(from_0deg_at_50%_50%,#f59e0b_0%,#ec4899_25%,#8b5cf6_50%,#06b6d4_75%,#f59e0b_100%)] animate-spin-vortex" />

            {/* Inner Button Content */}
            <span className="relative flex items-center gap-2.5 sm:gap-3 px-6 sm:px-8 md:px-12 py-3.5 sm:py-4 md:py-5 rounded-2xl bg-gradient-to-r from-purple-700 via-purple-600 to-pink-600 text-white font-black text-base sm:text-lg md:text-xl tracking-wider uppercase font-title overflow-hidden">
              {/* Shimmer sweep effect */}
              <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />

              <span className="relative z-10 flex items-center gap-2.5">
                ✦ {language === 'en' ? 'ENTER THE COSMOS' : 'BẮT ĐẦU TRẢI BÀI'} ✦
                <Hand className="w-5 h-5 md:w-6 md:h-6 group-hover:rotate-12 transition-transform" />
              </span>
            </span>
          </button>
        </div>

      </div>

      {/* ── Embedded CSS 60 FPS Keyframe Animations ── */}
      <style>{`
        /* ── Outer Zodiac Ring Rotation (60s) ── */
        .cosmic-zodiac-ring {
          --zodiac-radius: 112px;
          animation: spinZodiac 60s linear infinite;
          will-change: transform;
        }
        @media (min-width: 640px) {
          .cosmic-zodiac-ring {
            --zodiac-radius: 134px;
          }
        }
        @media (min-width: 768px) {
          .cosmic-zodiac-ring {
            --zodiac-radius: 164px;
          }
        }
        @keyframes spinZodiac {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        /* ── Inner Astral Wheel Counter-Rotation (45s) ── */
        .cosmic-astral-inner {
          animation: spinAstralCounter 45s linear infinite;
          will-change: transform;
        }
        @keyframes spinAstralCounter {
          from { transform: rotate(360deg); }
          to   { transform: rotate(0deg); }
        }

        /* ── 3D Floating / Levitating Cards Breathing ── */
        .group:hover .cosmic-levitate-left,
        .group:hover .cosmic-levitate-center,
        .group:hover .cosmic-levitate-right {
          animation-play-state: paused;
        }

        .cosmic-levitate-left {
          animation: levitateLeft 4.5s ease-in-out infinite;
          will-change: transform;
        }
        @keyframes levitateLeft {
          0%, 100% { transform: translate3d(-28px, 0, 10px) rotateY(-18deg) rotateZ(-12deg); }
          50%      { transform: translate3d(-28px, -8px, 15px) rotateY(-14deg) rotateZ(-10deg); }
        }

        .cosmic-levitate-center {
          animation: levitateCenter 4.2s ease-in-out infinite;
          animation-delay: -1.2s;
          will-change: transform;
        }
        @keyframes levitateCenter {
          0%, 100% { transform: translate3d(0, -6px, 25px) scale(1.05); }
          50%      { transform: translate3d(0, -16px, 35px) scale(1.08); }
        }

        .cosmic-levitate-right {
          animation: levitateRight 4.8s ease-in-out infinite;
          animation-delay: -2.4s;
          will-change: transform;
        }
        @keyframes levitateRight {
          0%, 100% { transform: translate3d(28px, 0, 10px) rotateY(18deg) rotateZ(12deg); }
          50%      { transform: translate3d(28px, -8px, 15px) rotateY(14deg) rotateZ(10deg); }
        }

        @media (min-width: 768px) {
          @keyframes levitateLeft {
            0%, 100% { transform: translate3d(-56px, 0, 15px) rotateY(-18deg) rotateZ(-16deg); }
            50%      { transform: translate3d(-56px, -14px, 25px) rotateY(-14deg) rotateZ(-14deg); }
          }
          @keyframes levitateCenter {
            0%, 100% { transform: translate3d(0, -10px, 40px) scale(1.06); }
            50%      { transform: translate3d(0, -24px, 55px) scale(1.1); }
          }
          @keyframes levitateRight {
            0%, 100% { transform: translate3d(56px, 0, 15px) rotateY(18deg) rotateZ(16deg); }
            50%      { transform: translate3d(56px, -14px, 25px) rotateY(14deg) rotateZ(14deg); }
          }
        }
      `}</style>
    </div>
  );
};

export default CosmicHeroPortal;
