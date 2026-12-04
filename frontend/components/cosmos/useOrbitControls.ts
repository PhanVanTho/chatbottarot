import { useEffect, useRef, useState, useCallback } from 'react';
import { CosmosDeviceClass, SphereCardGeometry } from './useCosmosLayout';

export interface OrbitControlsOptions {
  enabled: boolean;
  sphereRadius: number;
  deviceClass: CosmosDeviceClass;
  prefersReducedMotion: boolean;
  geometry: SphereCardGeometry[];
  onLowFpsDetected?: () => void;
}

export const ORBIT_SPEEDS = [
  { key: 'slow', labelVi: 'Rất chậm', labelEn: 'Gentle', value: 0.035 },
  { key: 'medium', labelVi: 'Vừa', labelEn: 'Medium', value: 0.075 },
  { key: 'fast', labelVi: 'Nhanh', labelEn: 'Brisk', value: 0.14 },
] as const;

export function useOrbitControls({
  enabled,
  sphereRadius,
  deviceClass,
  prefersReducedMotion,
  geometry,
  onLowFpsDetected,
}: OrbitControlsOptions) {
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const cardWrapRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [autoRotate, setAutoRotate] = useState<boolean>(() => !prefersReducedMotion);
  const [speedIndex, setSpeedIndex] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const stateRef = useRef({
    rotY: 0,
    rotX: 0,
    velX: 0,
    velY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0,
    hovered: false,
    autoRotate: !prefersReducedMotion,
    speedVal: ORBIT_SPEEDS[0].value as number,
    direction: 1 as 1 | -1,
    enabled,
    sphereRadius,
    geometry,
    deviceClass,
  });

  stateRef.current.autoRotate = autoRotate;
  stateRef.current.speedVal = ORBIT_SPEEDS[speedIndex].value;
  stateRef.current.direction = direction;
  stateRef.current.enabled = enabled;
  stateRef.current.sphereRadius = sphereRadius;
  stateRef.current.geometry = geometry;
  stateRef.current.deviceClass = deviceClass;

  const isTapClickAllowed = useCallback(() => {
    return stateRef.current.dragDist <= 14;
  }, []);

  const setHovered = useCallback((hovered: boolean) => {
    stateRef.current.hovered = hovered;
  }, []);

  const nudgeVelocity = useCallback((vx: number, vy = 0) => {
    stateRef.current.velX = vx;
    stateRef.current.velY = vy;
  }, []);

  const cycleSpeed = useCallback(() => {
    setSpeedIndex((prev) => (prev + 1) % ORBIT_SPEEDS.length);
  }, []);

  const toggleDirection = useCallback(() => {
    setDirection((prev) => (prev === 1 ? -1 : 1));
  }, []);

  const toggleAutoRotate = useCallback(() => {
    setAutoRotate((prev) => !prev);
  }, []);

  const getRotation = useCallback(() => {
    return {
      rotX: stateRef.current.rotX,
      rotY: stateRef.current.rotY,
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let lowFpsCounter = 0;
    let fpsNotified = false;

    const tick = (now: number) => {
      rafId = 0;
      const st = stateRef.current;
      if (!st.enabled || document.hidden) return;

      const rawDt = now - lastTs;
      const dt = Math.min(rawDt, 50) / 16.67;
      lastTs = now;

      // Monitor sustained low FPS on mobile webview to trigger optional lightweight ribbon fallback
      if (st.deviceClass === 'mobile' && rawDt > 42 && !fpsNotified) {
        lowFpsCounter += 1;
        if (lowFpsCounter >= 45) {
          fpsNotified = true;
          onLowFpsDetected?.();
        }
      } else if (rawDt <= 28) {
        lowFpsCounter = Math.max(0, lowFpsCounter - 1);
      }

      if (!st.dragging) {
        const autoStep = st.autoRotate && !st.hovered ? st.speedVal * st.direction : 0;
        st.rotY = (st.rotY + st.velX * dt + autoStep * dt) % 360;
        st.rotX = Math.max(-45, Math.min(45, st.rotX + st.velY * dt));
        st.velX *= 0.94;
        st.velY *= 0.94;
        if (Math.abs(st.velX) < 0.001) st.velX = 0;
        if (Math.abs(st.velY) < 0.001) st.velY = 0;
      }

      if (rigRef.current) {
        rigRef.current.style.transform = `rotateX(${st.rotX.toFixed(3)}deg) rotateY(${st.rotY.toFixed(3)}deg)`;
      }

      const cy = Math.cos((st.rotY * Math.PI) / 180);
      const sy = Math.sin((st.rotY * Math.PI) / 180);
      const cx = Math.cos((st.rotX * Math.PI) / 180);
      const sx = Math.sin((st.rotX * Math.PI) / 180);

      const cullThreshold = st.deviceClass === 'mobile' ? 0.54 : 0.48;
      const geom = st.geometry;
      for (let i = 0; i < geom.length; i++) {
        const el = cardWrapRefs.current[i];
        if (!el) continue;
        const g = geom[i];
        const z1 = -g.x * sy + g.z * cy;
        const zc = g.y * sx + z1 * cx;
        const depth = -zc;
        let op = (depth - st.sphereRadius * cullThreshold) / (st.sphereRadius * 0.22);
        op = op < 0 ? 0 : op > 1 ? 1 : op;

        el.style.opacity = op.toFixed(3);
        const visible = op >= 0.05;
        el.style.visibility = visible ? 'visible' : 'hidden';
        el.style.pointerEvents = op < 0.45 ? 'none' : 'auto';
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && stateRef.current.enabled && !document.hidden) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (!document.hidden) startLoop();
    };

    document.addEventListener('visibilitychange', onVisibility);
    startLoop();

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [enabled, onLowFpsDetected]);

  // Pointer & Wheel Drag listeners (re-binds cleanly whenever stageEl mounts after deck load or mode switch)
  useEffect(() => {
    const stage = stageEl;
    if (!stage) return;

    const startAt = (x: number, y: number) => {
      if (!stateRef.current.enabled) return;
      stateRef.current.dragging = true;
      stateRef.current.lastX = x;
      stateRef.current.lastY = y;
      stateRef.current.velX = 0;
      stateRef.current.velY = 0;
      stateRef.current.dragDist = 0;
    };

    const moveTo = (x: number, y: number) => {
      const st = stateRef.current;
      if (!st.dragging || !st.enabled) return;
      const dx = x - st.lastX;
      const dy = y - st.lastY;
      st.dragDist += Math.hypot(dx, dy);
      st.lastX = x;
      st.lastY = y;
      st.velX = -dx * 0.14;
      st.velY = dy * 0.09;
      st.rotY = (st.rotY - dx * 0.28) % 360;
      st.rotX = Math.max(-45, Math.min(45, st.rotX + dy * 0.18));
    };

    const onPointerDown = (e: PointerEvent) => {
      startAt(e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      moveTo(e.clientX, e.clientY);
    };

    const stopDrag = () => {
      stateRef.current.dragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (!stateRef.current.enabled) return;
      e.preventDefault();
      stateRef.current.velX += (e.deltaY || e.deltaX) * 0.025;
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    stage.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
      stage.removeEventListener('wheel', onWheel);
    };
  }, [stageEl]);

  return {
    stageRef: setStageEl,
    rigRef,
    cardWrapRefs,
    autoRotate,
    speedIndex,
    speedSpec: ORBIT_SPEEDS[speedIndex],
    direction,
    setHovered,
    isTapClickAllowed,
    nudgeVelocity,
    cycleSpeed,
    toggleDirection,
    toggleAutoRotate,
    getRotation,
  };
}

