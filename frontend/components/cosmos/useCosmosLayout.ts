import { useState, useEffect, useMemo } from 'react';

export type CosmosDeviceClass = 'mobile' | 'tablet' | 'desktop';
export type CosmosRenderMode = 'sphere' | 'ribbon';

export interface SphereRingSpec {
  count: number;
  phi: number;
}

export const SPHERE_RINGS: readonly SphereRingSpec[] = [
  { count: 10, phi: -35 },
  { count: 18, phi: -18 },
  { count: 22, phi: 0 },
  { count: 18, phi: 18 },
  { count: 10, phi: 35 },
];

export interface CardRingSlot {
  ring: number;
  col: number;
  count: number;
}

export const CARD_RING_MAP: readonly CardRingSlot[] = (() => {
  const map: CardRingSlot[] = [];
  SPHERE_RINGS.forEach((ring, ri) => {
    for (let c = 0; c < ring.count; c++) {
      map.push({ ring: ri, col: c, count: ring.count });
    }
  });
  return map;
})();

export interface SphereCardGeometry {
  thetaDeg: number;
  phiDeg: number;
  x: number;
  y: number;
  z: number;
  transform: string;
}

export interface CosmosLayoutMetrics {
  windowWidth: number;
  windowHeight: number;
  deviceClass: CosmosDeviceClass;
  sphereRadius: number;
  perspective: number;
  cardWidth: number;
  cardHeight: number;
  prefersReducedMotion: boolean;
  isLowEndDevice: boolean;
  geometry: SphereCardGeometry[];
}

export function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function detectLowEndDevice(): boolean {
  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
    if (!CSS.supports('transform-style', 'preserve-3d')) return true;
  }
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === 'number' && cores > 0 && cores <= 2) return true;
  return false;
}

export function useCosmosLayout(): CosmosLayoutMetrics {
  const [size, setSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(detectReducedMotion);

  useEffect(() => {
    let timer: number | undefined;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setSize({ w: window.innerWidth, h: window.innerHeight });
      }, 100);
    };
    window.addEventListener('resize', onResize);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onMqChange = () => setPrefersReducedMotion(Boolean(mq?.matches));
    mq?.addEventListener?.('change', onMqChange);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      mq?.removeEventListener?.('change', onMqChange);
    };
  }, []);

  const deviceClass: CosmosDeviceClass =
    size.w >= 1024 ? 'desktop' : size.w >= 768 ? 'tablet' : 'mobile';

  const sphereRadius = deviceClass === 'desktop' ? 760 : deviceClass === 'tablet' ? 600 : 440;
  const perspective = deviceClass === 'desktop' ? 800 : deviceClass === 'tablet' ? 700 : 560;
  const cardWidth = deviceClass === 'desktop' ? 76 : deviceClass === 'tablet' ? 64 : 52;
  const cardHeight = deviceClass === 'desktop' ? 128 : deviceClass === 'tablet' ? 108 : 88;
  const isLowEndDevice = useMemo(() => detectLowEndDevice(), []);

  const geometry = useMemo<SphereCardGeometry[]>(() => {
    return CARD_RING_MAP.map((cm) => {
      const ring = SPHERE_RINGS[cm.ring];
      const thetaDeg = (cm.col / cm.count) * 360;
      const phiRad = (ring.phi * Math.PI) / 180;
      const thetaRad = (thetaDeg * Math.PI) / 180;
      const x = sphereRadius * Math.cos(phiRad) * Math.sin(thetaRad);
      const y = sphereRadius * Math.sin(phiRad);
      const z = -sphereRadius * Math.cos(phiRad) * Math.cos(thetaRad);
      return {
        thetaDeg,
        phiDeg: ring.phi,
        x,
        y,
        z,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(-thetaDeg).toFixed(2)}deg) rotateX(${ring.phi}deg)`,
      };
    });
  }, [sphereRadius]);

  return {
    windowWidth: size.w,
    windowHeight: size.h,
    deviceClass,
    sphereRadius,
    perspective,
    cardWidth,
    cardHeight,
    prefersReducedMotion,
    isLowEndDevice,
    geometry,
  };
}
