import React, { useState, useRef } from 'react';
import { TarotCard } from '../../types';
import { CosmosLayoutMetrics, CosmosRenderMode } from './useCosmosLayout';
import CosmosCard from './CosmosCard';
import { RitualPhase } from '../../utils/cosmos/ritualMachine';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CosmosSphereProps {
  deck: TarotCard[];
  phase: RitualPhase;
  renderMode: CosmosRenderMode;
  pickedIndices: number[];
  layout: CosmosLayoutMetrics;
  backImageUrl: string;
  language: 'vi' | 'en';
  stageRef: React.Ref<HTMLDivElement>;
  rigRef: React.MutableRefObject<HTMLDivElement | null>;
  cardWrapRefs: React.MutableRefObject<Array<HTMLDivElement | null>>;
  isTapClickAllowed: () => boolean;
  onHoverChange: (hovered: boolean) => void;
  onPickCard: (index: number, sourceRect: DOMRect) => void;
}

export const CosmosSphere: React.FC<CosmosSphereProps> = ({
  deck,
  phase,
  renderMode,
  pickedIndices,
  layout,
  backImageUrl,
  language,
  stageRef,
  rigRef,
  cardWrapRefs,
  isTapClickAllowed,
  onHoverChange,
  onPickCard,
}) => {
  const ribbonRef = useRef<HTMLDivElement | null>(null);
  const [draggingRibbon, setDraggingRibbon] = useState(false);
  const dragStartRef = useRef({ x: 0, scrollLeft: 0, moved: false });

  const handleCardPick = (idx: number, rect: DOMRect) => {
    if (phase !== 'sphere') return;
    if (renderMode === 'sphere' && !isTapClickAllowed()) return;
    onPickCard(idx, rect);
  };

  // Fallback lightweight Ribbon mode for weak devices / Android 8-10 WebView / reduced-motion preference
  if (renderMode === 'ribbon') {
    const isCollapsed = phase === 'collapse';
    return (
      <div
        className={`relative w-full transition-all duration-500 ${
          isCollapsed || phase === 'gather' || phase === 'cutInterleave'
            ? 'opacity-0 pointer-events-none scale-95 h-0 overflow-hidden'
            : 'opacity-100 py-6'
        }`}
      >
        <div className="flex items-center justify-between px-4 sm:px-8 mb-3">
          <p className="text-xs sm:text-sm font-medium text-[var(--cosmos-muted)]">
            {language === 'en'
              ? 'Swipe horizontally across 78 cards and tap to draw 3'
              : 'Lướt ngang dải 78 lá bài và chạm để chọn 3 lá'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => ribbonRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
              aria-label={language === 'en' ? 'Scroll left' : 'Cuộn trái'}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-glass)] text-[var(--cosmos-ink)] flex items-center justify-center hover:border-[var(--cosmos-accent)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => ribbonRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
              aria-label={language === 'en' ? 'Scroll right' : 'Cuộn phải'}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-[var(--cosmos-line)] bg-[var(--cosmos-glass)] text-[var(--cosmos-ink)] flex items-center justify-center hover:border-[var(--cosmos-accent)] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={ribbonRef}
          onPointerDown={(e) => {
            if (!ribbonRef.current) return;
            setDraggingRibbon(true);
            dragStartRef.current = {
              x: e.clientX,
              scrollLeft: ribbonRef.current.scrollLeft,
              moved: false,
            };
          }}
          onPointerMove={(e) => {
            if (!draggingRibbon || !ribbonRef.current) return;
            const dx = e.clientX - dragStartRef.current.x;
            if (Math.abs(dx) > 6) dragStartRef.current.moved = true;
            ribbonRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx * 1.4;
          }}
          onPointerUp={() => setDraggingRibbon(false)}
          onPointerCancel={() => setDraggingRibbon(false)}
          className="w-full overflow-x-auto overflow-y-hidden py-8 px-6 cursor-grab active:cursor-grabbing scrollbar-none"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className="inline-flex items-center pr-12" style={{ minWidth: 'max-content' }}>
            {deck.map((card, i) => {
              const isPicked = pickedIndices.includes(i);
              return (
                <button
                  key={`${card.name}-${i}`}
                  type="button"
                  disabled={isPicked}
                  aria-label={
                    language === 'en' ? `Draw card ${i + 1}` : `Rút lá bài số ${i + 1}`
                  }
                  onClick={(e) => {
                    if (dragStartRef.current.moved) return;
                    handleCardPick(i, e.currentTarget.getBoundingClientRect());
                  }}
                  className={`relative aspect-[7/12] w-20 sm:w-24 rounded-xl overflow-hidden border border-[var(--cosmos-line-accent)] bg-[var(--cosmos-surface)] shadow-xl transition-transform duration-200 hover:-translate-y-4 hover:z-30 touch-manipulation cursor-pointer ${
                    i > 0 ? '-ml-9 sm:-ml-11' : ''
                  } ${isPicked ? 'opacity-0 pointer-events-none scale-75' : 'opacity-100'}`}
                >
                  <img
                    src={backImageUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover pointer-events-none"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const stageStateClass =
    phase === 'gather' || phase === 'cutInterleave'
      ? 'is-gathering'
      : phase === 'redeal'
      ? 'is-redeal-prep'
      : phase === 'collapse'
      ? 'is-collapsed'
      : '';

  return (
    <div
      ref={stageRef}
      aria-label={
        language === 'en'
          ? '3D 78-Card Celestial Panorama Sphere'
          : 'Vòm cầu toàn cảnh 78 lá bài Tarot'
      }
      className={`cosmos-dome-stage absolute inset-0 w-full h-full ${stageStateClass}`}
      style={{
        perspective: `${layout.perspective}px`,
        perspectiveOrigin: '50% 50%',
      }}
    >
      <div
        className="cosmos-dome-camera"
        style={{ transform: `translateZ(${layout.perspective}px)` }}
      >
        <div ref={rigRef} className="cosmos-dome-rig">
          {deck.map((card, i) => {
            const g = layout.geometry[i];
            if (!g) return null;
            return (
              <CosmosCard
                key={`${card.name}-${i}`}
                index={i}
                width={layout.cardWidth}
                height={layout.cardHeight}
                transform={g.transform}
                isPicked={pickedIndices.includes(i)}
                backImageUrl={backImageUrl}
                label={language === 'en' ? `Draw card ${i + 1}` : `Rút lá bài số ${i + 1}`}
                wrapRef={(el) => {
                  cardWrapRefs.current[i] = el;
                }}
                onHoverChange={onHoverChange}
                onPick={handleCardPick}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CosmosSphere;

