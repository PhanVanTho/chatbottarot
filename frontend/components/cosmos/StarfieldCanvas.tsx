import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

interface StarfieldCanvasProps {
  enabled: boolean;
  prefersReducedMotion: boolean;
  getRotation: () => { rotX: number; rotY: number };
}

interface StarPoint {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
}

/**
 * Lightweight 2D Canvas 3D-projected starfield synced with sphere rotation (~280 stars, zero WebGL overhead).
 */
export const StarfieldCanvas: React.FC<StarfieldCanvasProps> = ({
  enabled,
  prefersReducedMotion,
  getRotation,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = 260;
    const stars: StarPoint[] = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 14,
      y: (Math.random() - 0.5) * 14,
      z: (Math.random() - 0.5) * 14,
      size: 0.9 + Math.random() * 1.4,
      alpha: 0.22 + Math.random() * 0.5,
    }));

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();

    let rafId = 0;
    const drawFrame = () => {
      rafId = 0;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const { rotX, rotY } = getRotation();
      const ry = (-rotY * Math.PI) / 180;
      const rx = (rotX * Math.PI) / 180;
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);

      const fov = Math.min(width, height) * 0.72;
      const cxScreen = width / 2;
      const cyScreen = height / 2;
      const starColor = isLight ? '154, 80, 18' : '212, 175, 90';

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const x1 = s.x * cy - s.z * sy;
        const z1 = s.x * sy + s.z * cy;
        const y2 = s.y * cx - z1 * sx;
        const z2 = s.y * sx + z1 * cx + 5.8;

        if (z2 <= 0.6) continue;
        const px = cxScreen + (x1 / z2) * fov;
        const py = cyScreen + (y2 / z2) * fov;
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        const scale = Math.max(0.4, Math.min(1.8, 4.5 / z2));
        const op = s.alpha * (isLight ? 0.52 : 0.75) * Math.min(1, z2 / 3);
        ctx.fillStyle = `rgba(${starColor}, ${op.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.size * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      if (enabled && !prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && enabled && !prefersReducedMotion && !rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [enabled, prefersReducedMotion, getRotation, isLight]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[1] opacity-90 transition-opacity duration-500"
    />
  );
};

export default StarfieldCanvas;

