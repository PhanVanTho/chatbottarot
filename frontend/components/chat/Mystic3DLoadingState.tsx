import React, { useState, useEffect } from 'react';
import { Sparkles, Compass, Eye, Flame, Moon, Sun, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { API_ROOT } from '../../api';

export interface Mystic3DLoadingStateProps {
  cardNames?: string[];
  field?: string;
  language?: 'vi' | 'en';
}

export const Mystic3DLoadingState: React.FC<Mystic3DLoadingStateProps> = ({
  cardNames = [],
  field,
  language: propLang,
}) => {
  const { t, language: ctxLang } = useLanguage();
  const lang = propLang || ctxLang;

  const BACK_IMAGE = `${API_ROOT}/tarot/mat_sau.png`;

  // Cosmic Messages rotation (every 2.2s)
  const cosmicMessages = [
    {
      text: lang === 'en'
        ? '✦ Channeling cosmic energy from your 3 cards...'
        : '✦ Đang thấu thị năng lượng từ 3 lá bài của bạn...',
      icon: <Sparkles className="w-5 h-5 text-amber-400 animate-spin-slow" />,
      sub: lang === 'en' ? 'Aligning vibrational frequencies' : 'Đang điều hòa tần số rung động tâm thức',
    },
    {
      text: lang === 'en'
        ? '✦ Connecting multidimensional realms & cosmic whispers...'
        : '✦ Đang kết nối chiều không gian và lắng nghe lời thì thầm của vũ trụ...',
      icon: <Moon className="w-5 h-5 text-purple-400 animate-pulse" />,
      sub: lang === 'en' ? 'Listening to the astral tapestry' : 'Mở cánh cổng tri giác giữa các chiều không gian',
    },
    {
      text: lang === 'en'
        ? '✦ Decrypting past entanglements & present crossroads...'
        : '✦ Đang giải mã những nút thắt trong quá khứ và hiện tại...',
      icon: <Compass className="w-5 h-5 text-teal-400 animate-spin-slow" />,
      sub: lang === 'en' ? 'Synthesizing karmic patterns' : 'Hòa giải các nút thắt năng lượng nhân duyên',
    },
    {
      text: lang === 'en'
        ? '✦ The celestial veil of destiny is unveiling...'
        : '✦ Bức màn tương lai đang dần được hé mở...',
      icon: <Eye className="w-5 h-5 text-pink-400 animate-pulse" />,
      sub: lang === 'en' ? 'Crystallizing your prophecy' : 'Khắc họa bản đồ vận mệnh của bạn',
    },
  ];


  // Tarot Wisdom Carousel list (every 3.5s)
  const tarotWisdomList = [
    {
      id: 'fool',
      icon: '💡',
      title: lang === 'en' ? "The Fool's Journey" : 'Hành Trình Kẻ Khờ',
      tag: lang === 'en' ? 'Archetypal Wisdom' : 'Tri Thức Khởi Nguyên',
      desc: lang === 'en'
        ? "The 78 Tarot cards chronicle humanity's spiritual maturation through 22 archetypal cosmic lessons (Major Arcana) and 56 mundane daily experiences (Minor Arcana)."
        : '78 lá bài Tarot mô phỏng hành trình trưởng thành tâm linh của con người qua 22 bài học vũ trụ lớn (Major Arcana) và 56 trải nghiệm đời thường (Minor Arcana).',
    },
    {
      id: 'synchronicity',
      icon: '🔮',
      title: lang === 'en' ? 'Principle of Synchronicity' : 'Nguyên Lý Đồng Bộ',
      tag: lang === 'en' ? 'Jungian Psychology' : 'Tâm Lý Học Tiềm Thức',
      desc: lang === 'en'
        ? 'Psychologist Carl Jung posited that the cards you draw are never accidental, but an authentic mirror of your deepest subconscious at this exact moment.'
        : 'Nhà tâm lý học Carl Jung tin rằng các lá bài bạn rút không phải ngẫu nhiên, mà là sự phản chiếu tiềm thức sâu thẳm của bạn ngay tại thời điểm này.',
    },
    {
      id: 'mindful',
      icon: '🧘',
      title: lang === 'en' ? 'Mindful Reception' : 'Tâm Thế Đón Nhận',
      tag: lang === 'en' ? 'Inner Compass' : 'Khơi Mở Trực Giác',
      desc: lang === 'en'
        ? 'Tarot never dictates an unalterable fate. Instead, it illuminates hidden dimensions so you can make the most enlightened choices for your life.'
        : 'Tarot không ấn định tương lai bất biến. Tarot mở ra những góc nhìn tiềm ẩn để bạn đưa ra lựa chọn sáng suốt nhất cho cuộc đời mình.',
    },
    {
      id: 'action',
      icon: '🧭',
      title: lang === 'en' ? 'Empowered Action' : 'Lời Khuyên Thực Hành',
      tag: lang === 'en' ? 'Free Will' : 'Ý Chí Tự Quyết',
      desc: lang === 'en'
        ? 'Treat every interpretation as a contemplative compass. The supreme power to shape destiny always resides in your conscious hands.'
        : 'Hãy xem lời luận giải như một tấm bản đồ tham khảo. Quyền năng định đoạt số phận luôn nằm trong tay bạn.',
    },
  ];

  const [wisdomIndex, setWisdomIndex] = useState(0);
  const [isWisdomPaused, setIsWisdomPaused] = useState(false);

  useEffect(() => {
    if (isWisdomPaused) return;
    const timer = setInterval(() => {
      setWisdomIndex((prev) => (prev + 1) % tarotWisdomList.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [isWisdomPaused, tarotWisdomList.length]);

  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % cosmicMessages.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [cosmicMessages.length]);

  const slotLabels = [
    lang === 'en' ? 'Past' : 'Quá Khứ',
    lang === 'en' ? 'Present' : 'Hiện Tại',
    lang === 'en' ? 'Future' : 'Tương Lai',
  ];

  const slotColors = [
    { text: 'text-teal-400', border: 'border-teal-500/40', bg: 'bg-teal-500/10', glow: 'rgba(20,184,166,0.6)' },
    { text: 'text-purple-400', border: 'border-purple-500/40', bg: 'bg-purple-500/10', glow: 'rgba(168,85,247,0.6)' },
    { text: 'text-amber-400', border: 'border-amber-500/40', bg: 'bg-amber-500/10', glow: 'rgba(245,158,11,0.6)' },
  ];

  return (
    <div className="relative w-full min-h-[75vh] flex flex-col items-center justify-center py-12 px-4 overflow-hidden select-none">
      {/* ── Background Cosmic Aura Glows ── */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
        <div className="absolute w-[600px] md:w-[900px] h-[600px] md:h-[900px] rounded-full bg-purple-700/15 dark:bg-purple-900/25 blur-[140px] animate-pulse" />
        <div className="absolute w-[400px] md:w-[650px] h-[400px] md:h-[650px] rounded-full bg-amber-500/10 dark:bg-amber-500/15 blur-[120px] animate-pulse delay-700" />
        <div className="absolute w-[300px] md:w-[500px] h-[300px] md:h-[500px] rounded-full bg-pink-500/10 dark:bg-pink-600/15 blur-[100px] animate-pulse delay-1000" />
      </div>

      {/* ── Main 3D Scene: Orb + Orbiting Tarot Cards ── */}
      <div className="relative z-10 w-full max-w-xl h-72 md:h-80 flex items-center justify-center [perspective:1200px]">
        {/* Orbital System Container (Preserve-3D) */}
        <div className="relative w-64 md:w-80 h-64 md:h-80 flex items-center justify-center [transform-style:preserve-3d]">
          
          {/* 3D Vortex Rings */}
          <div className="absolute inset-0 rounded-full border border-purple-500/30 dark:border-purple-400/40 mystic-vortex-ring-1 pointer-events-none" />
          <div className="absolute inset-4 rounded-full border border-dashed border-amber-400/35 dark:border-amber-300/45 mystic-vortex-ring-2 pointer-events-none" />
          <div className="absolute inset-8 rounded-full border border-dotted border-pink-400/30 dark:border-pink-300/40 mystic-vortex-ring-3 pointer-events-none" />

          {/* Central Celestial Energy Orb */}
          <div className="relative z-10 w-28 h-28 md:w-36 md:h-36 rounded-full flex items-center justify-center">
            {/* Outer pulsating plasma bloom */}
            <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-purple-600 via-pink-600 to-amber-400 blur-xl opacity-70 animate-pulse" />

            {/* Core 3D Sphere */}
            <div className="relative w-full h-full rounded-full bg-gradient-to-br from-[#1a1230] via-[#2a134d] to-[#0c0817] border-2 border-amber-400/60 dark:border-amber-300/80 shadow-[0_0_50px_rgba(168,85,247,0.7),inset_0_0_25px_rgba(245,158,11,0.5)] flex flex-col items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(244,114,182,0.4),rgba(147,51,234,0.3)_40%,transparent_70%)]" />
              <Sparkles className="w-9 h-9 md:w-12 md:h-12 text-amber-300 animate-spin-slow drop-shadow-[0_0_12px_rgba(253,224,71,0.9)] z-10" />
              <span className="relative z-10 text-[9px] md:text-[10px] font-black tracking-[0.25em] text-purple-200 mt-1 uppercase font-title">
                TAROT TALK
              </span>
            </div>
          </div>

          {/* ── 3 Orbital Cards Flying Around the Orb ── */}
          {/* Card 1: Past (Teal Aura) */}
          <div className="absolute mystic-orbital-card-1 [transform-style:preserve-3d]">
            <div className="relative w-12 h-20 md:w-16 md:h-26 rounded-xl overflow-hidden border border-teal-400/70 shadow-[0_0_18px_rgba(20,184,166,0.6)] bg-[#0d0d16] group">
              <img
                src={BACK_IMAGE}
                alt="Past Card"
                className="w-full h-full object-cover opacity-90"
                onError={(e) => {
                  // Fallback geometric tarot back if image is loading
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-teal-950/80 via-transparent to-transparent flex items-end justify-center pb-1">
                <span className="text-[9px] font-bold text-teal-300 tracking-wider">I</span>
              </div>
            </div>
          </div>

          {/* Card 2: Present (Purple Aura) */}
          <div className="absolute mystic-orbital-card-2 [transform-style:preserve-3d]">
            <div className="relative w-12 h-20 md:w-16 md:h-26 rounded-xl overflow-hidden border border-purple-400/80 shadow-[0_0_22px_rgba(168,85,247,0.7)] bg-[#0d0d16] group">
              <img
                src={BACK_IMAGE}
                alt="Present Card"
                className="w-full h-full object-cover opacity-90"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-purple-950/80 via-transparent to-transparent flex items-end justify-center pb-1">
                <span className="text-[9px] font-bold text-purple-300 tracking-wider">II</span>
              </div>
            </div>
          </div>

          {/* Card 3: Future (Amber Aura) */}
          <div className="absolute mystic-orbital-card-3 [transform-style:preserve-3d]">
            <div className="relative w-12 h-20 md:w-16 md:h-26 rounded-xl overflow-hidden border border-amber-400/80 shadow-[0_0_22px_rgba(245,158,11,0.7)] bg-[#0d0d16] group">
              <img
                src={BACK_IMAGE}
                alt="Future Card"
                className="w-full h-full object-cover opacity-90"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-amber-950/80 via-transparent to-transparent flex items-end justify-center pb-1">
                <span className="text-[9px] font-bold text-amber-300 tracking-wider">III</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ── Dynamic Cosmic Message Carousel (2.2s Rotation) ── */}
      <div className="relative z-10 mt-6 md:mt-8 text-center max-w-lg px-4 flex flex-col items-center">
        {/* Animated Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 dark:bg-purple-900/30 border border-purple-400/30 backdrop-blur-md mb-3">
          {cosmicMessages[messageIndex].icon}
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-purple-800 dark:text-purple-300">
            {lang === 'en' ? 'Cosmic Resonance' : 'Cộng Hưởng Vũ Trụ'}
          </span>
        </div>

        {/* Dynamic Text with 3D Slide Transition */}
        <div className="min-h-[56px] flex flex-col items-center justify-center">
          <h3
            key={messageIndex}
            className="text-lg md:text-xl lg:text-2xl font-black bg-gradient-to-r from-purple-700 via-pink-600 to-amber-600 dark:from-purple-200 dark:via-pink-200 dark:to-amber-200 bg-clip-text text-transparent tracking-tight mystic-msg-slide"
          >
            {cosmicMessages[messageIndex].text}
          </h3>
          <p className="text-xs text-purple-900/60 dark:text-purple-300/60 font-medium mt-1">
            {cosmicMessages[messageIndex].sub}
          </p>
        </div>

        {/* Mystic Progress Bar / Waveform */}
        <div className="w-56 h-1.5 mt-5 rounded-full bg-purple-950/30 dark:bg-white/10 overflow-hidden relative border border-purple-500/20">
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-teal-400 via-purple-500 to-amber-400 rounded-full mystic-loading-progress" />
        </div>
      </div>


      {/* ── Tarot Wisdom Carousel Card (3.5s Rotation) ── */}
      <div
        className="relative z-10 mt-6 w-full max-w-xl mx-auto px-4"
        onMouseEnter={() => setIsWisdomPaused(true)}
        onMouseLeave={() => setIsWisdomPaused(false)}
      >
        <div className="relative p-5 rounded-3xl bg-white/80 dark:bg-[#120f24]/80 backdrop-blur-xl border border-amber-500/30 dark:border-purple-500/30 shadow-[0_10px_35px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden transition-all duration-300">
          {/* Header of Wisdom Card */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-base md:text-lg">{tarotWisdomList[wisdomIndex].icon}</span>
              <span className="text-xs md:text-sm font-black uppercase tracking-wider bg-gradient-to-r from-amber-600 to-purple-600 dark:from-amber-300 dark:to-purple-300 bg-clip-text text-transparent font-title">
                {tarotWisdomList[wisdomIndex].title}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-[9px] md:text-[10px] font-bold text-purple-700 dark:text-purple-300">
                {tarotWisdomList[wisdomIndex].tag}
              </span>
            </div>

            {/* Manual Controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setWisdomIndex((prev) => (prev - 1 + tarotWisdomList.length) % tarotWisdomList.length)}
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-stone-400 hover:text-stone-800 dark:hover:text-white transition-colors cursor-pointer"
                title="Previous wisdom"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setWisdomIndex((prev) => (prev + 1) % tarotWisdomList.length)}
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 text-stone-400 hover:text-stone-800 dark:hover:text-white transition-colors cursor-pointer"
                title="Next wisdom"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Description */}
          <p
            key={wisdomIndex}
            className="text-xs md:text-sm text-stone-700 dark:text-purple-200/90 leading-relaxed min-h-[46px] mystic-msg-slide font-medium"
          >
            "{tarotWisdomList[wisdomIndex].desc}"
          </p>

          {/* Indicator dots */}
          <div className="flex items-center justify-center gap-1.5 mt-3">
            {tarotWisdomList.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                onClick={() => setWisdomIndex(dotIdx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  dotIdx === wisdomIndex
                    ? 'w-6 bg-gradient-to-r from-amber-400 to-purple-500'
                    : 'w-1.5 bg-stone-300 dark:bg-white/20'
                }`}
                aria-label={`Go to slide ${dotIdx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ── Active 3 Cards Resonance Showcase ── */}
      {cardNames && cardNames.length > 0 && (
        <div className="relative z-10 mt-8 flex flex-col items-center gap-2">
          <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#7a6b98] dark:text-purple-300/50">
            {lang === 'en' ? 'Active Reading Alignment' : 'Bộ 3 Lá Đang Luận Giải'}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
            {cardNames.slice(0, 3).map((name, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border backdrop-blur-md shadow-sm transition-all duration-300 ${slotColors[idx].bg} ${slotColors[idx].border}`}
              >
                <div
                  className="w-2 h-2 rounded-full animate-ping"
                  style={{ backgroundColor: slotColors[idx].glow }}
                />
                <span className={`text-[11px] font-bold ${slotColors[idx].text}`}>
                  {slotLabels[idx]}:
                </span>
                <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                  {name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── CSS 3D Keyframe Animations (60 FPS GPU Composited) ── */}
      <style>{`
        /* ── Vortex Ring Rotations ── */
        .mystic-vortex-ring-1 {
          transform: rotateX(65deg) rotateY(15deg);
          animation: mysticSpinVortex 9s linear infinite;
          will-change: transform;
        }
        .mystic-vortex-ring-2 {
          transform: rotateY(65deg) rotateX(-20deg);
          animation: mysticSpinVortexReverse 11s linear infinite;
          will-change: transform;
        }
        .mystic-vortex-ring-3 {
          transform: rotateX(40deg) rotateY(55deg);
          animation: mysticSpinVortex 14s linear infinite;
          will-change: transform;
        }

        @keyframes mysticSpinVortex {
          from { transform: rotateX(65deg) rotateY(15deg) rotateZ(0deg); }
          to   { transform: rotateX(65deg) rotateY(15deg) rotateZ(360deg); }
        }
        @keyframes mysticSpinVortexReverse {
          from { transform: rotateY(65deg) rotateX(-20deg) rotateZ(360deg); }
          to   { transform: rotateY(65deg) rotateX(-20deg) rotateZ(0deg); }
        }

        /* ── 3D Orbital Cards (Ellipse in 3D Space) ── */
        /* Orbit Card 1: Phase 0 deg */
        .mystic-orbital-card-1 {
          animation: orbitCard3D_1 8s ease-in-out infinite;
          will-change: transform, z-index, opacity;
        }
        /* Orbit Card 2: Phase 120 deg (delay -2.67s) */
        .mystic-orbital-card-2 {
          animation: orbitCard3D_2 8s ease-in-out infinite;
          will-change: transform, z-index, opacity;
        }
        /* Orbit Card 3: Phase 240 deg (delay -5.33s) */
        .mystic-orbital-card-3 {
          animation: orbitCard3D_3 8s ease-in-out infinite;
          will-change: transform, z-index, opacity;
        }

        /* Desktop: rx: 140px, rz: 80px */
        @keyframes orbitCard3D_1 {
          0% {
            transform: translate3d(140px, -20px, 60px) rotateY(-20deg) scale(1.05);
            z-index: 30;
            opacity: 1;
          }
          25% {
            transform: translate3d(0px, 45px, 80px) rotateY(0deg) scale(1.12);
            z-index: 35;
            opacity: 1;
          }
          50% {
            transform: translate3d(-140px, -20px, 40px) rotateY(20deg) scale(1);
            z-index: 25;
            opacity: 0.95;
          }
          75% {
            transform: translate3d(0px, -65px, -80px) rotateY(0deg) scale(0.82);
            z-index: 5;
            opacity: 0.65;
          }
          100% {
            transform: translate3d(140px, -20px, 60px) rotateY(-20deg) scale(1.05);
            z-index: 30;
            opacity: 1;
          }
        }

        @keyframes orbitCard3D_2 {
          0% {
            transform: translate3d(-120px, -35px, -50px) rotateY(15deg) scale(0.86);
            z-index: 6;
            opacity: 0.7;
          }
          25% {
            transform: translate3d(70px, -55px, -70px) rotateY(-10deg) scale(0.82);
            z-index: 5;
            opacity: 0.65;
          }
          50% {
            transform: translate3d(130px, 10px, 70px) rotateY(-20deg) scale(1.08);
            z-index: 32;
            opacity: 1;
          }
          75% {
            transform: translate3d(-40px, 45px, 80px) rotateY(10deg) scale(1.1);
            z-index: 34;
            opacity: 1;
          }
          100% {
            transform: translate3d(-120px, -35px, -50px) rotateY(15deg) scale(0.86);
            z-index: 6;
            opacity: 0.7;
          }
        }

        @keyframes orbitCard3D_3 {
          0% {
            transform: translate3d(0px, 50px, 85px) rotateY(0deg) scale(1.15);
            z-index: 36;
            opacity: 1;
          }
          25% {
            transform: translate3d(-135px, 0px, 50px) rotateY(20deg) scale(1.02);
            z-index: 28;
            opacity: 0.95;
          }
          50% {
            transform: translate3d(-30px, -60px, -75px) rotateY(5deg) scale(0.82);
            z-index: 5;
            opacity: 0.65;
          }
          75% {
            transform: translate3d(125px, -25px, 40px) rotateY(-20deg) scale(0.98);
            z-index: 26;
            opacity: 0.95;
          }
          100% {
            transform: translate3d(0px, 50px, 85px) rotateY(0deg) scale(1.15);
            z-index: 36;
            opacity: 1;
          }
        }

        /* Mobile Responsive Adjustments (< 640px) */
        @media (max-width: 640px) {
          @keyframes orbitCard3D_1 {
            0% { transform: translate3d(95px, -15px, 40px) rotateY(-15deg) scale(0.95); z-index: 30; opacity: 1; }
            25% { transform: translate3d(0px, 35px, 55px) rotateY(0deg) scale(1.02); z-index: 35; opacity: 1; }
            50% { transform: translate3d(-95px, -15px, 30px) rotateY(15deg) scale(0.9); z-index: 25; opacity: 0.9; }
            75% { transform: translate3d(0px, -45px, -55px) rotateY(0deg) scale(0.75); z-index: 5; opacity: 0.6; }
            100% { transform: translate3d(95px, -15px, 40px) rotateY(-15deg) scale(0.95); z-index: 30; opacity: 1; }
          }
          @keyframes orbitCard3D_2 {
            0% { transform: translate3d(-85px, -25px, -40px) rotateY(10deg) scale(0.78); z-index: 6; opacity: 0.65; }
            25% { transform: translate3d(50px, -40px, -50px) rotateY(-10deg) scale(0.75); z-index: 5; opacity: 0.6; }
            50% { transform: translate3d(90px, 10px, 45px) rotateY(-15deg) scale(0.98); z-index: 32; opacity: 1; }
            75% { transform: translate3d(-30px, 35px, 55px) rotateY(10deg) scale(1.0); z-index: 34; opacity: 1; }
            100% { transform: translate3d(-85px, -25px, -40px) rotateY(10deg) scale(0.78); z-index: 6; opacity: 0.65; }
          }
          @keyframes orbitCard3D_3 {
            0% { transform: translate3d(0px, 40px, 60px) rotateY(0deg) scale(1.05); z-index: 36; opacity: 1; }
            25% { transform: translate3d(-95px, 0px, 35px) rotateY(15deg) scale(0.92); z-index: 28; opacity: 0.9; }
            50% { transform: translate3d(-20px, -45px, -50px) rotateY(5deg) scale(0.75); z-index: 5; opacity: 0.6; }
            75% { transform: translate3d(85px, -20px, 30px) rotateY(-15deg) scale(0.88); z-index: 26; opacity: 0.9; }
            100% { transform: translate3d(0px, 40px, 60px) rotateY(0deg) scale(1.05); z-index: 36; opacity: 1; }
          }
        }

        /* ── Dynamic Text Slide In ── */
        .mystic-msg-slide {
          animation: mysticMsgSlide 0.45s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        @keyframes mysticMsgSlide {
          from {
            opacity: 0;
            transform: translate3d(0, 12px, 0) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }

        /* ── Progress Waveform Pulse ── */
        .mystic-loading-progress {
          animation: mysticProgressWave 2.2s ease-in-out infinite alternate;
        }
        @keyframes mysticProgressWave {
          0% { width: 15%; transform: translateX(0%); }
          50% { width: 65%; transform: translateX(30%); }
          100% { width: 35%; transform: translateX(180%); }
        }
      `}</style>
    </div>
  );
};

export default Mystic3DLoadingState;

