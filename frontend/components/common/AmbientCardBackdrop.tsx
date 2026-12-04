import React, { useEffect, useState } from 'react';
import { TarotCard } from '../../types';
import { getCardBackdropTheme } from '../../utils/tarotBackdrop';
import { useTheme } from '../../contexts/ThemeContext';
import CardSymbolicSvg from './CardSymbolicSvg';

interface AmbientCardBackdropProps {
  activeCard: TarotCard | null;
  isRevealed: boolean;
  variant?: 'reading' | 'landing';
}

/**
 * AmbientCardBackdrop — Fixed GPU-friendly 4-layer dynamic backdrop:
 * Layer 0: Base Ambient Mesh Gradient (Mystic Dark / Celestial Ivory)
 * Layer 1: Custom 16:9 Scenic Backdrop (with responsive 640w/1280w srcSet) -> falls back to Card Artwork
 * Layer 2: Elemental Ambient Color Wash + Sacred Geometry SVG when no custom scenic artwork exists
 * Layer 3: Theme-aware WCAG contrast radial scrim / vignette
 */
export const AmbientCardBackdrop: React.FC<AmbientCardBackdropProps> = ({
  activeCard,
  isRevealed,
  variant = 'reading',
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const isLanding = variant === 'landing';
  const backdrop = getCardBackdropTheme(activeCard);
  const showActive = Boolean(isRevealed && activeCard);
  const [imgHidden, setImgHidden] = useState(false);
  const [useFallbackImg, setUseFallbackImg] = useState(false);

  useEffect(() => {
    setImgHidden(false);
    setUseFallbackImg(false);
  }, [backdrop.imageUrl, activeCard?.name]);

  const resolvedImgSrc =
    useFallbackImg && backdrop.fallbackImageUrl && backdrop.fallbackImageUrl !== backdrop.imageUrl
      ? backdrop.fallbackImageUrl
      : backdrop.imageUrl;

  const isCustomActive = backdrop.hasCustomBackdrop && !useFallbackImg;
  const imgSrcSet =
    isCustomActive && backdrop.imageUrlSm && resolvedImgSrc
      ? `${backdrop.imageUrlSm} 640w, ${resolvedImgSrc} 1280w`
      : undefined;

  return (
    <div
      data-testid="ambient-card-backdrop"
      data-active-card={showActive && activeCard ? activeCard.name : ''}
      data-element={showActive ? backdrop.element : 'default'}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Layer 0: Base Ambient Mesh Gradient */}
      <div className="absolute inset-0 ambient-mesh-bg transition-colors duration-700" />

      {/* Layer 1: Scenic 16:9 Backdrop or Card Artwork Fallback */}
      {showActive && resolvedImgSrc && !imgHidden && (
        <img
          key={resolvedImgSrc}
          data-testid="ambient-backdrop-image"
          src={resolvedImgSrc}
          srcSet={imgSrcSet}
          sizes="100vw"
          decoding="async"
          alt=""
          onError={() => {
            if (!useFallbackImg && backdrop.fallbackImageUrl && backdrop.fallbackImageUrl !== backdrop.imageUrl) {
              setUseFallbackImg(true);
            } else {
              setImgHidden(true);
            }
          }}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out will-change-[opacity] ${
            isCustomActive
              ? isLanding
                ? 'opacity-42 dark:opacity-48'
                : 'opacity-60 dark:opacity-65'
              : 'opacity-40 dark:opacity-50 scale-105'
          }`}
        />
      )}

      {/* Layer 2: Elemental Ambient Color Wash */}
      <div
        className="absolute inset-0 transition-opacity duration-700 ease-out will-change-[opacity]"
        style={{
          background: isDark ? backdrop.gradientDark : backdrop.gradientLight,
          opacity: showActive ? (isLanding ? 0.92 : 0.8) : 0,
        }}
      />

      {/* Layer 2.5: Sacred Symbolic Geometry Fallback for cards without bespoke 16:9 artwork */}
      <div
        className="absolute inset-0 transition-opacity duration-700 ease-out"
        style={{
          color: backdrop.accentColor,
          opacity: showActive && !isCustomActive ? (isDark ? 0.55 : 0.65) : 0,
        }}
      >
        {showActive && !isCustomActive && (
          <CardSymbolicSvg
            element={backdrop.element}
            rank={backdrop.rank}
            isMajor={backdrop.isMajor}
          />
        )}
      </div>

      {/* Layer 3: Radial Vignette Scrim (Open center behind 3 cards, darker edges/bottom for WCAG contrast) */}
      <div
        data-testid="ambient-scrim"
        className="absolute inset-0 transition-opacity duration-700 ease-out"
        style={{
          background: isLanding
            ? isDark
              ? 'linear-gradient(90deg, rgba(7, 6, 13, 0.78) 0%, rgba(7, 6, 13, 0.42) 55%, rgba(7, 6, 13, 0.66) 100%), radial-gradient(ellipse 80% 70% at 50% 42%, rgba(7, 6, 13, 0.14) 0%, rgba(7, 6, 13, 0.72) 100%)'
              : 'linear-gradient(90deg, rgba(248, 246, 240, 0.82) 0%, rgba(248, 246, 240, 0.48) 58%, rgba(248, 246, 240, 0.72) 100%), radial-gradient(ellipse 80% 70% at 50% 42%, rgba(248, 246, 240, 0.20) 0%, rgba(248, 246, 240, 0.76) 100%)'
            : isDark
            ? 'radial-gradient(ellipse 75% 65% at 50% 38%, rgba(7, 6, 13, 0.18) 0%, rgba(7, 6, 13, 0.58) 58%, rgba(7, 6, 13, 0.90) 100%)'
            : 'radial-gradient(ellipse 75% 65% at 50% 38%, rgba(248, 246, 240, 0.34) 0%, rgba(248, 246, 240, 0.68) 62%, rgba(248, 246, 240, 0.90) 100%)',
          opacity: showActive ? 1 : 0,
        }}
      />
    </div>
  );
};

export default AmbientCardBackdrop;
