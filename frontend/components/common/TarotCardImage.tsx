import React, { useState, useEffect, useRef } from 'react';

interface TarotCardImageProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  style?: React.CSSProperties;
}

/**
 * TarotCardImage enforces fixed aspect-[7/12] sizing with a Mystic skeleton placeholder
 * to guarantee Zero CLS while loading 78 Tarot card assets across Web & WebView.
 * Checks imgRef.complete on mount/src change so cached images never get stuck at opacity-0.
 */
export const TarotCardImage: React.FC<TarotCardImageProps> = ({
  src,
  alt,
  fallbackSrc = '/tarot/mat_sau.png',
  className = '',
  imgClassName = '',
  eager = false,
  style,
}) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setCurrentSrc(src);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const handleImgRef = (el: HTMLImageElement | null) => {
    imgRef.current = el;
    if (el && el.complete && el.naturalWidth > 0 && !loaded) {
      setLoaded(true);
    }
  };

  return (
    <div
      className={`relative aspect-[7/12] overflow-hidden bg-[#13111c] ${className}`}
      style={style}
    >
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-purple-950/70 via-[#1d1736] to-[#0a0a0f]"
        />
      )}
      <img
        ref={handleImgRef}
        src={currentSrc}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (fallbackSrc && currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
          } else {
            setLoaded(true);
          }
        }}
        className={`relative z-10 w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
};

export default TarotCardImage;
