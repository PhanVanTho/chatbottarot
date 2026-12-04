import React from 'react';

interface CosmosCardProps {
  index: number;
  width: number;
  height: number;
  transform: string;
  isPicked: boolean;
  backImageUrl: string;
  label: string;
  wrapRef: (el: HTMLDivElement | null) => void;
  onHoverChange: (hovered: boolean) => void;
  onPick: (index: number, rect: DOMRect) => void;
}

export const CosmosCard: React.FC<CosmosCardProps> = React.memo(
  ({
    index,
    width,
    height,
    transform,
    isPicked,
    backImageUrl,
    label,
    wrapRef,
    onHoverChange,
    onPick,
  }) => {
    return (
      <div
        ref={wrapRef}
        className={`cosmos-card-wrap ${isPicked ? 'is-picked' : ''}`}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          marginLeft: `${-width / 2}px`,
          marginTop: `${-height / 2}px`,
          transform,
        }}
      >
        <button
          type="button"
          className="cosmos-card-btn"
          aria-label={label}
          disabled={isPicked}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') onHoverChange(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') onHoverChange(false);
          }}
          onClick={(e) => {
            e.stopPropagation();
            const rect = e.currentTarget.getBoundingClientRect();
            onPick(index, rect);
          }}
        >
          <img
            src={backImageUrl}
            alt=""
            draggable={false}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover block pointer-events-none"
          />
        </button>
      </div>
    );
  }
);

CosmosCard.displayName = 'CosmosCard';
export default CosmosCard;

