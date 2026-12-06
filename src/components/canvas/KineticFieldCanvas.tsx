import { useEffect, useRef, useState } from 'react';

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  strength: number;
  isIntro?: boolean;
}

function getReducedMotionQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)');
}

function wrapAngleDelta(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function baseFlowAngle(x: number, y: number, w: number, h: number, time: number): number {
  const nx = x / Math.max(w, 1);
  const ny = y / Math.max(h, 1);
  return (
    Math.sin(nx * 3.1 + ny * 1.9 + time * 0.26) * 0.62 +
    Math.cos(nx * 1.6 - ny * 2.8 - time * 0.19) * 0.38 -
    0.34
  );
}

/**
 * Full-viewport spring-physics magnetic vector field.
 * - Move cursor to bend and magnetize needles with velocity vortex inertia.
 * - Hold primary mouse button and drag for a stronger vortex swirl.
 * - Click (or quick-tap on touchscreens without scrolling) to send an elastic
 *   oxblood-crested wave ring across the lattice.
 * - Automatically throttles when idle, pauses in background tabs, scales density
 *   on 4K screens, and subscribes live to `prefers-reduced-motion` changes.
 */
export function KineticFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [staticFallback, setStaticFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      ctx = null;
    }

    if (!ctx) {
      setStaticFallback(true);
      return;
    }

    const motionQuery = getReducedMotionQuery();
    let reduced = Boolean(motionQuery?.matches);
    setStaticFallback(reduced);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let count = 0;
    let spacing = 38;

    let homeX = new Float32Array(0);
    let homeY = new Float32Array(0);
    let ambient = new Float32Array(0);
    let angle = new Float32Array(0);
    let angVel = new Float32Array(0);
    let offX = new Float32Array(0);
    let offY = new Float32Array(0);
    let velX = new Float32Array(0);
    let velY = new Float32Array(0);
    let energy = new Float32Array(0);
    let crest = new Float32Array(0);

    const waves: Shockwave[] = [];

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      lastMoveTs: 0,
      vx: 0,
      vy: 0,
      active: false,
      down: false,
      touchStartX: 0,
      touchStartY: 0,
      touchActive: false,
    };

    let lastScrollY = window.scrollY;
    let scrollShear = 0;
    let rafId = 0;
    let lastTs = 0;
    let lastIdleDraw = 0;
    let simTime = 1.4;
    let settled = false;

    const buildGrid = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      spacing =
        width < 640 ? 36 : width < 1100 ? 38 : width <= 1920 ? 40 : Math.round(width / 46);
      cols = Math.ceil(width / spacing) + 1;
      rows = Math.ceil(height / spacing) + 1;
      count = cols * rows;

      const offsetX = (width - (cols - 1) * spacing) * 0.5;
      const offsetY = (height - (rows - 1) * spacing) * 0.5;

      homeX = new Float32Array(count);
      homeY = new Float32Array(count);
      ambient = new Float32Array(count);
      angle = new Float32Array(count);
      angVel = new Float32Array(count);
      offX = new Float32Array(count);
      offY = new Float32Array(count);
      velX = new Float32Array(count);
      velY = new Float32Array(count);
      energy = new Float32Array(count);
      crest = new Float32Array(count);

      // Precompute soft ambient magnetic pocket positioned gently above-right of hero portrait
      const ambOriginX = width * 0.85;
      const ambOriginY = height * 0.22;
      const ambRadius = width < 1024 ? 190 : 260;
      const ambPeak = width < 640 ? 0.05 : width < 1024 ? 0.09 : 0.17;

      let idx = 0;
      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * spacing;
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          homeX[idx] = x;
          homeY[idx] = y;
          angle[idx] = baseFlowAngle(x, y, width, height, simTime);
          const d = Math.hypot(x - ambOriginX, y - ambOriginY);
          if (d < ambRadius) {
            const fall = 1 - d / ambRadius;
            ambient[idx] = fall * fall * ambPeak;
          }
          idx++;
        }
      }
    };

    const applyStaticContour = () => {
      const cx = width * 0.84;
      const cy = height * 0.24;
      const radius = width < 1024 ? 200 : 280;
      for (let i = 0; i < count; i++) {
        offX[i] = 0;
        offY[i] = 0;
        crest[i] = 0;
        const dx = homeX[i] - cx;
        const dy = homeY[i] - cy;
        const d = Math.hypot(dx, dy);
        if (d < radius) {
          const t = 1 - d / radius;
          angle[i] = Math.atan2(dy, dx) + Math.PI * 0.28;
          energy[i] = t * t * (width < 1024 ? 0.16 : 0.28);
        } else {
          angle[i] = baseFlowAngle(homeX[i], homeY[i], width, height, simTime);
          energy[i] = 0;
        }
      }
    };

    const drawFrame = () => {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';

      const baseLen = spacing * 0.24;
      const idleAlpha = width < 640 ? 0.12 : 0.2;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(84, 99, 122, ${idleAlpha})`;
      ctx.lineWidth = 1.05;

      for (let i = 0; i < count; i++) {
        if (energy[i] > 0.045 || crest[i] > 0.045) continue;
        const cx = homeX[i] + offX[i];
        const cy = homeY[i] + offY[i];
        const half = baseLen * 0.5;
        const dx = Math.cos(angle[i]) * half;
        const dy = Math.sin(angle[i]) * half;
        ctx.moveTo(cx - dx, cy - dy);
        ctx.lineTo(cx + dx, cy + dy);
      }
      ctx.stroke();

      // Expanding delicate hairline pulse on explicit user clicks/taps
      for (let w = 0; w < waves.length; w++) {
        const wave = waves[w];
        if (wave.isIntro) continue;
        const fade = Math.max(0, 1 - wave.radius / wave.maxRadius);
        const ringAlpha = fade * fade * 0.18 * wave.strength;
        if (ringAlpha <= 0.008) continue;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(124, 38, 59, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = 0; i < count; i++) {
        const e = energy[i];
        const wv = crest[i];
        if (e <= 0.045 && wv <= 0.045) continue;

        const peak = Math.max(e, wv);
        const cx = homeX[i] + offX[i];
        const cy = homeY[i] + offY[i];
        const len = baseLen + peak * (spacing * 0.3);
        const half = len * 0.5;
        const cos = Math.cos(angle[i]);
        const sin = Math.sin(angle[i]);

        const navT = Math.min(1, e * 1.2);
        const oxT = Math.min(1, wv * 1.15);
        const r = Math.round((84 + (22 - 84) * navT) * (1 - oxT) + 124 * oxT);
        const g = Math.round((99 + (58 - 99) * navT) * (1 - oxT) + 38 * oxT);
        const b = Math.round((122 + (99 - 122) * navT) * (1 - oxT) + 59 * oxT);
        const alpha = Math.min(0.84, idleAlpha + peak * 0.62);

        ctx.beginPath();
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.05 + peak * 0.95;
        ctx.moveTo(cx - cos * half, cy - sin * half);
        ctx.lineTo(cx + cos * half, cy + sin * half);
        ctx.stroke();

        if (peak > 0.24) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.78).toFixed(3)})`;
          ctx.arc(cx + cos * half, cy + sin * half, 1.1 + peak * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const spawnWave = (x: number, y: number, strength = 1, isIntro = false) => {
      if (reduced) return;
      if (waves.length >= 6) waves.shift();
      const maxRadius = Math.hypot(width, height) * (isIntro ? 0.88 : 0.76);
      waves.push({ x, y, radius: 12, maxRadius, strength, isIntro });
      settled = false;
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const step = (ts: number) => {
      rafId = 0;
      if (document.hidden || reduced) return;

      // Throttle gentle ambient drift to ~20fps when no pointer/wave/scroll motion is active
      const isIdle = !pointer.active && waves.length === 0 && Math.abs(scrollShear) < 0.05 && settled;
      if (isIdle && ts - lastIdleDraw < 50) {
        rafId = window.requestAnimationFrame(step);
        return;
      }
      lastIdleDraw = ts;

      const dt = lastTs ? Math.min(0.05, Math.max(0.008, (ts - lastTs) / 1000)) : 0.016;
      lastTs = ts;
      simTime += dt;

      pointer.vx *= Math.pow(0.0018, dt);
      pointer.vy *= Math.pow(0.0018, dt);
      scrollShear *= Math.pow(0.004, dt);

      const speed = Math.hypot(pointer.vx, pointer.vy);
      const radius = pointer.down ? 275 : 210;
      const radiusSq = radius * radius;
      const springK = 19;
      const angSpringK = 22;
      const posDamp = Math.pow(0.012, dt);
      const angDamp = Math.pow(0.018, dt);
      const energyDecay = Math.pow(0.06, dt);
      const crestDecay = Math.pow(0.032, dt);

      for (let w = waves.length - 1; w >= 0; w--) {
        const wave = waves[w];
        wave.radius += (wave.isIntro ? 430 : 560) * dt;
        if (wave.radius > wave.maxRadius) {
          waves.splice(w, 1);
        }
      }

      const pointerAngle = speed > 18 ? Math.atan2(pointer.vy, pointer.vx) : 0;
      let maxMotion = 0;

      for (let i = 0; i < count; i++) {
        const hx = homeX[i];
        const hy = homeY[i];
        let targetAngle = baseFlowAngle(hx, hy, width, height, simTime) + scrollShear * 0.025;
        let targetEnergy = ambient[i];
        let targetCrest = 0;

        if (pointer.active) {
          const dx = pointer.x - hx;
          const dy = pointer.y - hy;
          const dSq = dx * dx + dy * dy;
          if (dSq < radiusSq) {
            const d = Math.sqrt(dSq) || 0.001;
            const norm = 1 - d / radius;
            const influence = norm * norm;
            const toCursor = Math.atan2(dy, dx);
            const swirlBias = pointer.down ? Math.PI * 0.36 : 0;

            if (speed > 28) {
              const flowMix = Math.min(0.75, speed / 950);
              const blended = toCursor + wrapAngleDelta(pointerAngle, toCursor) * flowMix;
              targetAngle = blended + swirlBias * influence;
            } else {
              targetAngle = toCursor + swirlBias * influence;
            }

            const pushMag = (pointer.down ? -26 : -14) * influence * norm;
            const dragMag = pointer.down ? 0.045 : 0.024;
            velX[i] += ((dx / d) * pushMag + pointer.vx * dragMag * influence) * dt * 16;
            velY[i] += ((dy / d) * pushMag + pointer.vy * dragMag * influence) * dt * 16;

            const boost = pointer.down ? 1.0 : Math.min(0.95, 0.58 + speed / 1100);
            targetEnergy = Math.max(targetEnergy, influence * boost);
          }
        }

        for (let w = 0; w < waves.length; w++) {
          const wave = waves[w];
          const wdx = hx - wave.x;
          const wdy = hy - wave.y;
          const wd = Math.hypot(wdx, wdy) || 0.001;
          const bandWidth = wave.isIntro ? 78 : 64;
          const distFromFront = Math.abs(wd - wave.radius);
          if (distFromFront < bandWidth) {
            const fade = Math.max(0, 1 - wave.radius / wave.maxRadius);
            const envelope = Math.cos((distFromFront / bandWidth) * (Math.PI * 0.5));
            const pulse = envelope * envelope * fade * wave.strength;

            const tangent = Math.atan2(wdy, wdx) + Math.PI * 0.5;
            angVel[i] += wrapAngleDelta(tangent, angle[i]) * pulse * 26 * dt;
            velX[i] += (wdx / wd) * pulse * 190 * dt;
            velY[i] += (wdy / wd) * pulse * 190 * dt;

            if (wave.isIntro) {
              targetEnergy = Math.max(targetEnergy, pulse * 0.52);
            } else {
              targetCrest = Math.max(targetCrest, pulse * 0.86);
              targetEnergy = Math.max(targetEnergy, pulse * 0.55);
            }
          }
        }

        const aDelta = wrapAngleDelta(targetAngle, angle[i]);
        angVel[i] = (angVel[i] + aDelta * angSpringK * dt) * angDamp;
        angle[i] += angVel[i] * dt;

        velX[i] = (velX[i] - offX[i] * springK * dt) * posDamp;
        velY[i] = (velY[i] - offY[i] * springK * dt) * posDamp;
        offX[i] += velX[i] * dt;
        offY[i] += velY[i] * dt;

        energy[i] =
          targetEnergy > energy[i]
            ? energy[i] + (targetEnergy - energy[i]) * Math.min(1, dt * 18)
            : energy[i] * energyDecay;

        crest[i] =
          targetCrest > crest[i]
            ? crest[i] + (targetCrest - crest[i]) * Math.min(1, dt * 22)
            : crest[i] * crestDecay;

        const m = Math.abs(velX[i]) + Math.abs(velY[i]) + crest[i];
        if (m > maxMotion) maxMotion = m;
      }

      settled = maxMotion < 0.08 && speed < 5;
      drawFrame();
      rafId = window.requestAnimationFrame(step);
    };

    const startLoop = () => {
      if (rafId !== 0 || document.hidden || reduced) return;
      lastTs = 0;
      rafId = window.requestAnimationFrame(step);
    };

    buildGrid();
    if (reduced) {
      applyStaticContour();
      drawFrame();
    } else {
      drawFrame();
      startLoop();
    }

    const introTimer = window.setTimeout(() => {
      if (!reduced && width >= 640) {
        spawnWave(width * 0.84, height * 0.24, 0.65, true);
      }
    }, 180);

    const onPointerMove = (e: PointerEvent) => {
      if (reduced) return;
      const now = e.timeStamp || performance.now();
      if (!pointer.active) {
        pointer.prevX = e.clientX;
        pointer.prevY = e.clientY;
        pointer.lastMoveTs = now;
      } else {
        const dtSec = Math.min(0.05, Math.max(0.008, (now - pointer.lastMoveTs) / 1000));
        pointer.prevX = pointer.x;
        pointer.prevY = pointer.y;
        pointer.vx = Math.max(-1400, Math.min(1400, (e.clientX - pointer.prevX) / dtSec * 0.65));
        pointer.vy = Math.max(-1400, Math.min(1400, (e.clientY - pointer.prevY) / dtSec * 0.65));
        pointer.lastMoveTs = now;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      settled = false;
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduced) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      if (e.pointerType === 'touch') {
        pointer.touchStartX = e.clientX;
        pointer.touchStartY = e.clientY;
        pointer.touchActive = true;
        return;
      }

      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.down = true;
      spawnWave(e.clientX, e.clientY, 1.0, false);
      startLoop();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (pointer.touchActive && !reduced) {
          const moved = Math.hypot(
            e.clientX - pointer.touchStartX,
            e.clientY - pointer.touchStartY
          );
          if (moved < 12) {
            spawnWave(e.clientX, e.clientY, 0.72, false);
            startLoop();
          }
        }
        pointer.touchActive = false;
        pointer.active = false;
        pointer.down = false;
        return;
      }
      pointer.down = false;
    };

    const onPointerCancel = () => {
      pointer.touchActive = false;
      pointer.active = false;
      pointer.down = false;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.down = false;
    };

    const onScroll = () => {
      if (reduced) return;
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      scrollShear = Math.max(-12, Math.min(12, scrollShear + dy * 0.07));
      settled = false;
    };

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!reduced) {
        startLoop();
      }
    };

    const onResize = () => {
      buildGrid();
      if (reduced) {
        applyStaticContour();
      }
      drawFrame();
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      setStaticFallback(reduced);
      if (reduced) {
        stopLoop();
        waves.length = 0;
        pointer.active = false;
        pointer.down = false;
        applyStaticContour();
        drawFrame();
      } else {
        buildGrid();
        drawFrame();
        startLoop();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery?.addEventListener?.('change', onMotionChange);

    return () => {
      window.clearTimeout(introTimer);
      stopLoop();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery?.removeEventListener?.('change', onMotionChange);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        data-testid={staticFallback ? 'kinetic-field-static' : 'kinetic-field-canvas'}
        className="block h-full w-full"
      />
    </div>
  );
}
