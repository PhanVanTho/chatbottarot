import React from 'react';

interface BrandLogoProps {
  className?: string;
  showSubtitle?: boolean;
}

/**
 * Concept 3: The Oracle's Ligature — Icon Mark (100x100)
 * Monogram T·O with the Tarot Card Portal and 4-point Polaris Star.
 */
export const BrandIconMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M 16 18 H 84 V 29 H 74 V 24 H 55 V 78 L 63 83 H 37 L 45 78 V 24 H 26 V 29 H 16 V 18 Z"
      fill="currentColor"
    />
    <rect
      x="33"
      y="34"
      width="34"
      height="36"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.5"
    />
    <path
      d="M 50 40 Q 50 52 62 52 Q 50 52 50 64 Q 50 52 38 52 Q 50 52 50 40 Z"
      fill="currentColor"
    />
  </svg>
);

/**
 * Concept 3: The Oracle's Ligature — Full Typographic Wordmark (320x80)
 * Custom editorial serif/sans pairing with sculpted Tarot-Portal 'O'.
 */
export const BrandFullLogo: React.FC<BrandLogoProps> = ({
  className = 'h-10 w-auto',
  showSubtitle = false,
}) => (
  <svg
    viewBox="0 0 320 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Tarot Talk"
  >
    <text
      x="16"
      y="45"
      fill="currentColor"
      fontFamily="'Playfair Display', Georgia, serif"
      fontSize="31"
      fontWeight="600"
      letterSpacing="4"
    >
      TAR
    </text>
    <g transform="translate(103, 18)">
      <path
        d="M 3 0 H 23 V 27 H 10 L 3 33 V 0 Z"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="miter"
      />
      <path
        d="M 13 6 Q 13 13.5 20 13.5 Q 13 13.5 13 21 Q 13 13.5 6 13.5 Q 13 13.5 13 6 Z"
        fill="currentColor"
      />
    </g>
    <text
      x="135"
      y="45"
      fill="currentColor"
      fontFamily="'Playfair Display', Georgia, serif"
      fontSize="31"
      fontWeight="600"
      letterSpacing="4"
    >
      T
    </text>
    <line
      x1="168"
      y1="20"
      x2="168"
      y2="47"
      stroke="currentColor"
      strokeWidth="1"
      opacity="0.3"
    />
    <text
      x="180"
      y="45"
      fill="currentColor"
      fontFamily="'Outfit', sans-serif"
      fontSize="27"
      fontWeight="300"
      letterSpacing="5"
    >
      TALK
    </text>
    {showSubtitle && (
      <text
        x="17"
        y="64"
        fill="currentColor"
        fontFamily="'Inter', sans-serif"
        fontSize="8.5"
        letterSpacing="4.2"
        opacity="0.58"
      >
        INTUITIVE DIALOGUE · EST. MMXXVI
      </text>
    )}
  </svg>
);
