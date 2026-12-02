import React, { useState, useEffect } from 'react';
import { BrandIconMark } from './common/BrandLogo';
import {
  Sun, Sparkles, Clock, CheckCircle2, XCircle, Share2,
  RefreshCw, Compass, ArrowRight, ShieldCheck, HeartHandshake
} from 'lucide-react';
import { api, API_ROOT, resolveAssetUrl } from '../api';
import { DailyReading } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { soundManager } from '../utils/soundManager';
import { StoryCardModal } from './story/StoryCardModal';
import TarotCardImage from './common/TarotCardImage';
import toast from 'react-hot-toast';

interface DailyCardViewProps {
  onNavigateHome?: () => void;
  userName?: string;
}

export const DailyCardView: React.FC<DailyCardViewProps> = ({
  onNavigateHome,
  userName = 'Lữ Khách Hữu Duyên'
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [hasDrawnToday, setHasDrawnToday] = useState<boolean>(false);
  const [reading, setReading] = useState<DailyReading | null>(null);
  const [tarotDeck, setTarotDeck] = useState<any[]>([]);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState<boolean>(false);

  // Fetch status & deck on mount
  useEffect(() => {
    fetchStatus();
    loadTarotDeck();
  }, []);

  const loadTarotDeck = async () => {
    try {
      const res = await api.getTarotDeck();
      if (res.cards) {
        setTarotDeck(res.cards);
      }
    } catch (e) {
      console.warn('Could not load deck for image resolution:', e);
    }
  };

  // Countdown timer ticking down to midnight
  useEffect(() => {
    if (countdownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdownSeconds]);

  const fetchStatus = async () => {
    setIsLoading(true);
    try {
      const res = await api.getDailyCardStatus();
      setHasDrawnToday(res.has_drawn_today);
      setReading(res.reading);
      setCountdownSeconds(res.seconds_until_next_reset || 0);
      if (res.has_drawn_today && res.reading) {
        setIsFlipped(true);
      }
    } catch (err: any) {
      console.warn('Could not fetch daily status:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrawCard = async () => {
    if (isDrawing || hasDrawnToday) return;

    setIsDrawing(true);
    soundManager.playShuffle();

    try {
      // Delay for shuffle dramatic effect
      await new Promise((r) => setTimeout(r, 650));
      soundManager.playCardFlip();
      setIsFlipped(true);

      const res = await api.drawDailyCard(language);
      setHasDrawnToday(true);
      setReading(res.reading);
      setCountdownSeconds(res.seconds_until_next_reset || 0);
      soundManager.playMysticSuccess();
      toast.success(isEn ? 'Daily card revealed!' : 'Đã đón nhận quẻ bài ngày mới thành công!');
    } catch (err: any) {
      toast.error(err?.message || (isEn ? 'Failed to draw card' : 'Lỗi rút quẻ bài ngày mới'));
      setIsFlipped(false);
    } finally {
      setIsDrawing(false);
    }
  };

  // Format seconds to HH:MM:SS
  const formatCountdown = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Robust Card Image URL Resolver (Web + Capacitor safe)
  const resolveCardImageUrl = (imgPath?: string, cardName?: string) => {
    if (cardName && tarotDeck.length > 0) {
      const match = tarotDeck.find(
        (c) => c.name?.toLowerCase().trim() === cardName.toLowerCase().trim()
      );
      if (match?.img) {
        return resolveAssetUrl(`/tarot/cards/${match.img}`);
      }
    }

    if (imgPath) {
      if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
        return imgPath;
      }
      return resolveAssetUrl(imgPath);
    }

    return resolveAssetUrl('/tarot/mat_sau.png');
  };

  // Unicode NFC normalized strings (eliminates separated accents: Kiê´m -> Kiếm, Đâ`y -> Đầy)
  const cleanVietnameseText = (str?: string): string => {
    if (!str) return '';
    return str
      .replace(/â[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) => (m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'ầ' : 'ấ'))
      .replace(/Â[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) => (m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'Ầ' : 'Ấ'))
      .replace(/ê[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) => (m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'ề' : 'ế'))
      .replace(/Ê[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) => (m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'Ề' : 'Ế'))
      .replace(/ô[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) => (m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'ồ' : 'ố'))
      .replace(/Ô[`'\u00b4\u02ca\u0060\u02cb\u0300\u0301]/g, (m) => (m.includes('`') || m.includes('\u0060') || m.includes('\u02cb') || m.includes('\u0300') ? 'Ồ' : 'Ố'))
      .replace(/\u00b4/g, '\u0301')
      .replace(/\u02ca/g, '\u0301')
      .replace(/\u0060/g, '\u0300')
      .replace(/\u02cb/g, '\u0300')
      .replace(/\u02dc/g, '\u0303')
      .normalize('NFC');
  };

  const parseList = (val: any): string[] => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
      return val ? [val] : [];
    }
    return [];
  };

  const cleanTitle = cleanVietnameseText(reading?.energy_title || '');
  const cleanMessage = cleanVietnameseText(reading?.message || '');
  const cleanDos = parseList(reading?.dos).map((d) => cleanVietnameseText(String(d || '')));
  const cleanDonts = parseList(reading?.donts).map((d) => cleanVietnameseText(String(d || '')));
  const cleanCardName = cleanVietnameseText(reading?.card_name || '');

  return (
    <div className="relative flex-1 flex flex-col h-full w-full overflow-y-auto overflow-x-hidden px-4 pt-6 pb-28 md:py-10 bg-[#f8f6f0] dark:bg-[#07060d] text-[#1e1435] dark:text-[#f2ede4] items-center transition-colors duration-300">
      {/* Background subtle celestial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-[#b45309]/10 dark:bg-[#d4af5a]/10 rounded-full blur-[130px] pointer-events-none" />

      {/* Header Title Section */}
      <div className="text-center max-w-xl mx-auto mb-6 md:mb-8 z-10 shrink-0">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#b45309]/10 dark:bg-[#d4af5a]/10 border border-[#b45309]/30 dark:border-[#d4af5a]/30 text-[#b45309] dark:text-[#d4af5a] text-xs font-bold uppercase tracking-wider mb-3">
          <Sun className="w-4 h-4 animate-spin-slow" />
          {isEn ? 'Daily Oracle • 100% Free' : 'Quẻ Ngày Mới • Miễn Phí 100%'}
        </div>
        <h1 className="text-2xl md:text-4xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4] tracking-wide mb-2">
          {isEn ? 'Daily Guidance Card' : 'Thông Điệp Vũ Trụ Hôm Nay'}
        </h1>
        <p className="text-xs md:text-sm text-[#5e5374] dark:text-[#b4adc2] max-w-md mx-auto leading-relaxed">
          {isEn
            ? 'Each dawn, draw one sacred card to align your intentions, awaken intuition, and receive celestial wisdom.'
            : 'Mỗi sớm mai thức giấc, hãy rút một lá bài định mệnh để định hướng tâm thức, khai mở trực giác và đón nhận phúc lành.'}
        </p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-16 gap-3 text-[#5e5374] dark:text-[#b4adc2]">
          <RefreshCw className="w-8 h-8 animate-spin text-[#b45309] dark:text-[#d4af5a]" />
          <p className="text-xs">{isEn ? 'Reading cosmic alignment...' : 'Đang kết nối năng lượng vũ trụ...'}</p>
        </div>
      ) : (
        <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 z-10 pb-8">
          {/* Card Presentation Section */}
          <div className="flex flex-col items-center shrink-0">
            {/* 3D Flip Card Container */}
            <div
              className="relative w-[210px] sm:w-[250px] md:w-[280px] aspect-[7/12] cursor-pointer"
              style={{ perspective: '1200px' }}
              onClick={!hasDrawnToday ? handleDrawCard : undefined}
            >
              <div
                className="relative w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-2xl rounded-3xl"
                style={{
                  transformStyle: 'preserve-3d',
                  WebkitTransformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                {/* CARD BACK (Unflipped) */}
                <div
                  className="absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-br from-indigo-950 via-[#1b1534] to-[#07060d] border-2 border-[#d4af5a]/55 p-3 shadow-2xl flex flex-col items-center justify-center text-center overflow-hidden group"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  {/* Outer ornamental frame */}
                  <div className="absolute inset-2 border border-[#d4af5a]/30 rounded-2xl pointer-events-none" />
                  <div className="w-24 h-24 rounded-full bg-[#d4af5a]/10 border border-[#d4af5a]/40 flex items-center justify-center mb-4 shadow-inner group-hover:scale-110 transition-transform text-[#d4af5a]">
                    <BrandIconMark className="w-12 h-12" />
                  </div>
                  <h3 className="font-serif font-bold text-[#f2ede4] text-lg uppercase tracking-widest mb-1">
                    CHATBOT TAROT
                  </h3>
                  <p className="text-[11px] text-[#d4af5a] font-mono tracking-wider">
                    {isEn ? 'TAP TO REVEAL' : 'CHẠM ĐỂ MỞ QUẺ'}
                  </p>
                </div>

                {/* CARD FRONT (Flipped / Revealed) */}
                <div
                  className="absolute inset-0 w-full h-full rounded-3xl bg-black border-2 border-[#d4af5a]/65 p-2 shadow-2xl overflow-hidden flex flex-col items-center"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <TarotCardImage
                    src={resolveCardImageUrl(reading?.card_image, reading?.card_name)}
                    alt={cleanCardName || 'Tarot Card'}
                    fallbackSrc={`${API_ROOT}/tarot/mat_sau.png`}
                    eager
                    className="w-full h-full rounded-2xl"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none rounded-2xl z-20" />
                  <div className="absolute bottom-4 text-center px-2 z-30">
                    <span className="font-serif font-bold text-white text-sm md:text-base drop-shadow-md tracking-wider">
                      {cleanCardName}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons below card */}
            <div className="mt-6 flex flex-col items-center gap-3">
              {!hasDrawnToday ? (
                <button
                  type="button"
                  onClick={handleDrawCard}
                  disabled={isDrawing}
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 font-bold text-xs uppercase tracking-wider shadow-lg transition-opacity flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {isDrawing
                    ? (isEn ? 'Channeling Energy...' : 'Đang Xáo & Mở Bài...')
                    : (isEn ? 'DRAW DAILY CARD (FREE)' : 'RÚT QUẺ NGÀY MỚI (MIỄN PHÍ)')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsStoryModalOpen(true)}
                  className="min-h-[48px] px-6 py-3 rounded-2xl bg-[#1e1435] text-[#fbf9f4] dark:bg-[#d4af5a] dark:text-[#07060d] hover:opacity-90 font-bold text-xs uppercase tracking-wider shadow-md transition-opacity flex items-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  {isEn ? 'Export 9:16 Story Card' : 'Xuất Thẻ Story 9:16'}
                </button>
              )}

              {/* Countdown Timer to next draw */}
              {hasDrawnToday && (
                <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#fbf9f4] dark:bg-[#0e0c18] border border-[#e2d6bc] dark:border-white/10 text-xs text-[#5e5374] dark:text-[#b4adc2] font-mono">
                  <Clock className="w-3.5 h-3.5 text-[#b45309] dark:text-[#d4af5a]" />
                  <span>
                    {isEn ? 'Next draw in:' : 'Lượt rút mới sau:'}{' '}
                    <b className="text-[#b45309] dark:text-[#d4af5a]">{formatCountdown(countdownSeconds)}</b>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Reading Details & Do's / Don'ts Section */}
          {hasDrawnToday && reading && (
            <div className="flex-1 min-w-0 max-w-xl w-full bg-[#fbf9f4]/95 dark:bg-[#0e0c18]/92 border border-[#e2d6bc] dark:border-[#d4af5a]/25 rounded-3xl p-6 md:p-8 shadow-sm space-y-5">
              {/* Energy Title */}
              <div>
                <span className="text-xs font-bold text-[#b45309] dark:text-[#d4af5a] uppercase tracking-widest block mb-1">
                  {isEn ? 'Daily Energy Signature' : 'Năng Lượng Chủ Đạo Hôm Nay'}
                </span>
                <h2 className="text-xl md:text-2xl font-serif font-bold text-[#1e1435] dark:text-[#f2ede4] leading-snug">
                  {cleanTitle}
                </h2>
              </div>

              {/* Celestial Message */}
              <div className="text-xs sm:text-sm text-[#3b2f4a] dark:text-[#d6d0e0] leading-relaxed space-y-2 whitespace-pre-line border-y border-[#e2d6bc]/80 dark:border-white/10 py-4 font-sans">
                {cleanMessage}
              </div>

              {/* Do's and Don'ts Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {/* Do's */}
                <div className="p-4 rounded-2xl bg-emerald-500/[0.08] border border-emerald-600/25 dark:border-emerald-500/30 space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{isEn ? "Today's Do's" : 'Nên Thực Hiện'}</span>
                  </div>
                  <ul className="text-xs text-[#1e1435] dark:text-[#d6d0e0] space-y-1.5">
                    {cleanDos.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-snug">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Don'ts */}
                <div className="p-4 rounded-2xl bg-rose-500/[0.08] border border-rose-600/25 dark:border-rose-500/30 space-y-2">
                  <div className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-bold text-xs uppercase tracking-wider">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>{isEn ? "Today's Don'ts" : 'Nên Tránh'}</span>
                  </div>
                  <ul className="text-xs text-[#1e1435] dark:text-[#d6d0e0] space-y-1.5">
                    {cleanDonts.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-snug">
                        <span className="text-rose-600 dark:text-rose-400 font-bold shrink-0">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Home Navigation button */}
              {onNavigateHome && (
                <div className="pt-2 flex justify-end">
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
                      onNavigateHome();
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#b45309]/30 dark:border-[#d4af5a]/30 bg-[#b45309]/10 dark:bg-[#d4af5a]/10 hover:bg-[#b45309]/20 dark:hover:bg-[#d4af5a]/20 text-xs text-[#b45309] dark:text-[#d4af5a] flex items-center gap-1.5 transition-colors font-bold cursor-pointer"
                  >
                    <span>{isEn ? 'Perform a 3-Card Reading' : 'Trải bài chuyên sâu 3 lá'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Story Card Exporter Modal */}
      {reading && (
        <StoryCardModal
          isOpen={isStoryModalOpen}
          onClose={() => setIsStoryModalOpen(false)}
          cardName={cleanCardName}
          cardImage={resolveCardImageUrl(reading.card_image, reading.card_name)}
          energyTitle={cleanTitle}
          quote={cleanMessage}
          seekerName={(userName || (isEn ? 'Destined Seeker' : 'Lữ Khách Hữu Duyên')).normalize('NFC')}
          readingDate={reading.reading_date}
        />
      )}
    </div>
  );
};

