import React from 'react';
import { TarotElementType } from '../../utils/tarotBackdrop';

interface CardSymbolicSvgProps {
  element: TarotElementType;
  rank: number;
  isMajor: boolean;
}

function renderHorizon(element: TarotElementType, rank: number): React.ReactNode {
  if (element === 'water') {
    const yOff = (rank % 4) * 14;
    return (
      <>
        <path
          d={`M0 ${650 + yOff} Q400 ${600 - yOff} 800 ${655 + yOff} T1600 ${645 - yOff} L1600 900 L0 900 Z`}
          fill="currentColor"
          fillOpacity={0.06}
        />
        <path
          d={`M0 ${715 - yOff} Q420 ${765 + yOff} 820 ${705 - yOff} T1600 ${725 + yOff} L1600 900 L0 900 Z`}
          fill="currentColor"
          fillOpacity={0.08}
        />
        <path
          d={`M80 ${645 + yOff} Q440 ${620 - yOff} 820 ${645 + yOff} T1520 ${640 - yOff}`}
          strokeWidth={1.2}
          opacity={0.42}
        />
        <path
          d="M180 745 Q800 725 1420 745"
          strokeWidth={0.9}
          strokeDasharray="8 12"
          opacity={0.32}
        />
      </>
    );
  }
  if (element === 'fire') {
    const peak = 540 - (rank % 5) * 18;
    return (
      <>
        <path
          d={`M0 900 L0 710 L280 ${peak + 90} L560 660 L800 ${peak} L1060 650 L1320 ${peak + 80} L1600 700 L1600 900 Z`}
          fill="currentColor"
          fillOpacity={0.06}
          strokeWidth={1.1}
          strokeOpacity={0.34}
        />
        <path
          d="M0 900 L0 770 L390 675 L800 720 L1210 665 L1600 770 L1600 900 Z"
          fill="currentColor"
          fillOpacity={0.07}
        />
        <circle
          cx={800}
          cy={430}
          r={250 + (rank % 3) * 28}
          strokeWidth={0.8}
          strokeDasharray="3 10"
          opacity={0.28}
        />
      </>
    );
  }
  if (element === 'air') {
    const shift = (rank % 6) * 22;
    return (
      <>
        <path
          d={`M0 680 Q320 ${610 - shift} 680 655 T1600 620 L1600 900 L0 900 Z`}
          fill="currentColor"
          fillOpacity={0.05}
        />
        <line
          x1={0}
          y1={230 + shift}
          x2={1600}
          y2={180 + shift}
          strokeWidth={0.8}
          strokeDasharray="14 10"
          opacity={0.25}
        />
        <line x1={0} y1={580 - shift} x2={1600} y2={530 - shift} strokeWidth={0.9} opacity={0.3} />
        <path d="M120 740 L520 620 L800 680 L1140 590 L1480 735" strokeWidth={1.1} opacity={0.35} />
      </>
    );
  }
  return (
    <>
      <path
        d="M0 700 Q800 615 1600 700 L1600 900 L0 900 Z"
        fill="currentColor"
        fillOpacity={0.06}
        strokeWidth={1.1}
        strokeOpacity={0.35}
      />
      <path d="M0 765 Q800 690 1600 765 L1600 900 L0 900 Z" fill="currentColor" fillOpacity={0.07} />
      <path
        d="M360 760 A440 380 0 0 1 1240 760"
        strokeWidth={0.9}
        strokeDasharray="5 9"
        opacity={0.3}
      />
    </>
  );
}

function renderMinorGlyph(
  element: TarotElementType,
  x: number,
  y: number,
  s = 1,
  rotDeg = 0,
  key?: React.Key
): React.ReactNode {
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${s}) rotate(${rotDeg})`} opacity={0.62}>
      {element === 'water' && (
        <path
          d="M-24 -12 C-18 16, 18 16, 24 -12 Z M0 9 L0 26 M-14 26 L14 26"
          strokeWidth={1.3}
          fill="currentColor"
          fillOpacity={0.06}
        />
      )}
      {element === 'air' && (
        <>
          <line x1={0} y1={-34} x2={0} y2={26} strokeWidth={1.4} />
          <line x1={-14} y1={10} x2={14} y2={10} strokeWidth={1.3} />
          <circle cx={0} cy={-34} r={3} fill="currentColor" />
        </>
      )}
      {element === 'fire' && (
        <>
          <line x1={0} y1={-32} x2={0} y2={28} strokeWidth={1.6} />
          <path d="M-8 -18 L0 -32 L8 -18" strokeWidth={1.1} />
          <circle cx={0} cy={-32} r={5} fill="currentColor" fillOpacity={0.25} />
        </>
      )}
      {(element === 'earth' || element === 'spirit') && (
        <>
          <circle cx={0} cy={0} r={22} strokeWidth={1.3} fill="currentColor" fillOpacity={0.05} />
          <polygon points="0,-16 10,14 -15,-5 15,-5 -10,14" strokeWidth={0.95} opacity={0.82} />
        </>
      )}
    </g>
  );
}

function renderMajorFocal(num: number): React.ReactNode {
  const cx = 800;
  const cy = 395;
  switch (num) {
    case 0:
      return (
        <>
          <circle cx={1090} cy={210} r={76} strokeWidth={1.4} opacity={0.65} />
          <circle cx={1090} cy={210} r={118} strokeDasharray="4 8" strokeWidth={0.9} opacity={0.4} />
          <path d="M180 640 L580 510 L690 610" strokeWidth={1.6} opacity={0.6} />
        </>
      );
    case 10:
      return (
        <>
          <circle cx={cx} cy={cy} r={228} strokeWidth={1.5} opacity={0.64} />
          <circle cx={cx} cy={cy} r={168} strokeWidth={1.0} opacity={0.5} />
          <circle cx={cx} cy={cy} r={74} strokeWidth={1.2} opacity={0.6} />
          <line x1={572} y1={cy} x2={1028} y2={cy} strokeWidth={1.0} opacity={0.48} />
          <line x1={cx} y1={167} x2={cx} y2={623} strokeWidth={1.0} opacity={0.48} />
        </>
      );
    case 17:
      return (
        <>
          <line x1={cx} y1={145} x2={cx} y2={415} strokeWidth={1.5} opacity={0.76} />
          <line x1={665} y1={280} x2={935} y2={280} strokeWidth={1.5} opacity={0.76} />
          <line x1={715} y1={195} x2={885} y2={365} strokeWidth={1.1} opacity={0.58} />
          <line x1={885} y1={195} x2={715} y2={365} strokeWidth={1.1} opacity={0.58} />
        </>
      );
    default:
      return (
        <>
          <ellipse cx={cx} cy={cy} rx={240} ry={170} strokeWidth={1.4} opacity={0.58} />
          <ellipse
            cx={cx}
            cy={cy}
            rx={195}
            ry={130}
            strokeDasharray="4 8"
            strokeWidth={0.95}
            opacity={0.42}
          />
          <circle cx={cx} cy={cy} r={62} strokeWidth={1.2} opacity={0.55} />
        </>
      );
  }
}

function renderMinorFocal(element: TarotElementType, rank: number): React.ReactNode {
  const cx = 800;
  const cy = 385;
  if (rank >= 11) {
    return (
      <>
        <circle cx={cx} cy={cy} r={185} strokeWidth={1.2} opacity={0.5} />
        <circle cx={cx} cy={cy} r={245} strokeDasharray="4 10" strokeWidth={0.9} opacity={0.36} />
        {renderMinorGlyph(element, cx, cy, 2.0, rank === 12 ? 16 : 0, 'court')}
      </>
    );
  }
  const pts: Array<[number, number, number, number]> = [];
  const safeRank = Math.max(1, Math.min(10, rank || 1));
  if (safeRank === 1) {
    return (
      <>
        <circle cx={cx} cy={cy} r={175} strokeWidth={1.2} opacity={0.46} />
        <circle cx={cx} cy={cy} r={245} strokeDasharray="3 9" strokeWidth={0.9} opacity={0.35} />
        {renderMinorGlyph(element, cx, cy, 2.3, 0, 'ace')}
      </>
    );
  }
  for (let i = 0; i < safeRank; i++) {
    const ang = (i / safeRank) * Math.PI * 2 - Math.PI / 2;
    const rx = safeRank <= 4 ? 190 : 250;
    const ry = safeRank <= 4 ? 120 : 175;
    pts.push([cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, 1.05, 0]);
  }
  return (
    <>
      <circle cx={cx} cy={cy} r={250} strokeWidth={0.9} opacity={0.34} />
      <circle cx={cx} cy={cy} r={335} strokeDasharray="4 10" strokeWidth={0.8} opacity={0.24} />
      {pts.map(([x, y, s, rot], idx) => renderMinorGlyph(element, x, y, s, rot, idx))}
    </>
  );
}

export const CardSymbolicSvg: React.FC<CardSymbolicSvgProps> = React.memo(({ element, rank, isMajor }) => {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-full h-full block"
    >
      <g>
        {renderHorizon(element, rank)}
        {isMajor ? renderMajorFocal(rank) : renderMinorFocal(element, rank)}
      </g>
    </svg>
  );
});

CardSymbolicSvg.displayName = 'CardSymbolicSvg';
export default CardSymbolicSvg;

