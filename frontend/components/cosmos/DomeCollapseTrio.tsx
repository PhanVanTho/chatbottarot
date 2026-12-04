import React from 'react';
import { TarotCard } from '../../types';
import { resolveAssetUrl } from '../../api';
import {
  SPREAD_POSITIONS_VI,
  SPREAD_POSITIONS_EN,
  SpreadSlotIndex,
} from '../../utils/cosmos/ritualMachine';

interface DomeCollapseTrioProps {
  visible: boolean;
  deck: TarotCard[];
  pickedIndices: number[];
  revealedSlots: [boolean, boolean, boolean];
  activeSlot: SpreadSlotIndex | null;
  backImageUrl: string;
  language: 'vi' | 'en';
  onActivateSlot: (slot: SpreadSlotIndex) => void;
}

export const DomeCollapseTrio: React.FC<DomeCollapseTrioProps> = ({
  visible,
  deck,
  pickedIndices,
  revealedSlots,
  activeSlot,
  backImageUrl,
  language,
  onActivateSlot,
}) => {
  if (!visible || pickedIndices.length < 3) return null;

  const positions = language === 'en' ? SPREAD_POSITIONS_EN : SPREAD_POSITIONS_VI;

  return (
    <section
      aria-label={
        language === 'en' ? '3 Drawn Cards Centerpiece' : '3 lá bài đã chọn tại trung tâm'
      }
      className="w-full flex items-center justify-center px-3 sm:px-6 pt-14 sm:pt-16 pb-4"
    >
      <div
        className="grid grid-cols-3 items-start gap-2.5 sm:gap-5 md:gap-8 w-full max-w-[360px] sm:max-w-[540px] md:max-w-[600px] justify-center"
        style={{ perspective: '1400px' }}
      >
        {([0, 1, 2] as const).map((s) => {
          const cardIdx = pickedIndices[s];
          const card = deck[cardIdx];
          if (!card) return null;

          const isFlipped = revealedSlots[s];
          const isActive = activeSlot === s;
          const frontImg = card.img ? resolveAssetUrl(`/tarot/cards/${card.img}`) : backImageUrl;

          return (
            <div key={s} className="flex flex-col items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="text-[10px] sm:text-xs font-semibold tracking-[0.12em] uppercase text-[var(--cosmos-accent)] whitespace-nowrap">
                {positions[s]}
              </span>

              <button
                type="button"
                data-testid={`cosmos-hero-slot-${s}`}
                onClick={() => onActivateSlot(s)}
                aria-label={
                  isFlipped
                    ? `${positions[s]}: ${card.name}`
                    : `${positions[s]} — ${language === 'en' ? 'Tap to reveal' : 'Chạm để lật'}`
                }
                className={`cosmos-hero-card-btn focus-visible:ring-2 focus-visible:ring-[var(--cosmos-accent)] rounded-2xl ${
                  isFlipped ? 'is-flipped' : ''
                } ${isActive ? 'is-active' : ''}`}
              >
                {/* Back Face */}
                <span className="cosmos-hero-face">
                  <img src={backImageUrl} alt="" className="w-full h-full object-cover block" />
                  <span className="absolute inset-x-1.5 bottom-2 py-1 px-1.5 rounded-full bg-[var(--cosmos-glass-strong)] border border-[var(--cosmos-line-accent)] text-[10px] sm:text-[11px] font-semibold text-[var(--cosmos-accent)] text-center whitespace-nowrap block">
                    {language === 'en' ? 'Flip' : 'Lật mở'}
                  </span>
                </span>

                {/* Front Face */}
                <span className="cosmos-hero-face front">
                  <img
                    src={frontImg}
                    alt={card.name}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover block"
                  />
                </span>
              </button>

              <div
                className="font-serif text-xs sm:text-base md:text-lg font-semibold text-[var(--cosmos-ink)] text-center min-h-[2.2rem] leading-snug line-clamp-2 w-full"
                aria-live="polite"
              >
                {isFlipped ? card.name : language === 'en' ? 'Hidden' : 'Đang ẩn'}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DomeCollapseTrio;

