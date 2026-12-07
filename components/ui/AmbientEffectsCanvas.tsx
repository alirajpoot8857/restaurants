'use client';

import React, { useEffect, useRef } from 'react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useQuality } from '@/hooks/useQuality';
import { resolveThemeFeatures } from '@/lib/theme-vars';
import { useHydrated } from '@/hooks/useHydrated';
import {
  TrailPoint,
  createTrailPoint,
  stepTrailPoints,
  subscribeSharedTick,
} from '@/lib/motion';
import { pointerState, subscribePointer, subscribeViewport } from '@/lib/perf/runtimeStore';
import { subscribeConfettiBurst } from '@/lib/perf/confettiBus';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  colorIdx: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  life: number;
  colorIdx: number;
}

function readThemeRgbs(): [string, string, string] {
  const styles = getComputedStyle(document.documentElement);
  const p = styles.getPropertyValue('--rgb-primary').trim() || '185 62 38';
  const a = styles.getPropertyValue('--rgb-accent').trim() || '217 138 43';
  const s = styles.getPropertyValue('--rgb-secondary').trim() || '63 82 52';
  return [p, a, s];
}

/**
 * Unified single <canvas> for particles, cursor trail, and pooled confetti bursts.
 * Uses desynchronized hint, adaptive DPR via QualityGovernor, and stops drawing when idle.
 */
export function AmbientEffectsCanvas() {
  const tier = useMotionTierContext();
  const quality = useQuality();
  const hydrated = useHydrated();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const particlesFlag = RESTAURANT_CONFIG.features.particles;
  const trailFlag =
    RESTAURANT_CONFIG.features.cursorTrail &&
    RESTAURANT_CONFIG.animationSettings.intensity === 'max';

  const qualityAllowsParticles = quality === 'L3' || quality === 'L2';
  const qualityAllowsTrail = quality === 'L3' || quality === 'L2';

  const particlesOn = tier === 'full' && particlesFlag && qualityAllowsParticles;
  const trailOn = tier === 'full' && trailFlag && qualityAllowsTrail;
  const confettiAllowed = tier !== 'reduced';

  const enabled = hydrated && (particlesOn || trailOn || confettiAllowed);

  useEffect(() => {
    if (!enabled || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { desynchronized: true });
    if (!ctx) return;

    const { particles: particleStyle, trailShape } = resolveThemeFeatures();
    let themeRgbs = readThemeRgbs();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isDirty = false;

    const applySize = () => {
      const maxDpr = quality === 'L2' ? 1.25 : tier === 'full' ? 2 : 1.5;
      const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    applySize();

    const unsubViewport = subscribeViewport(() => applySize());

    const mutationObs = new MutationObserver(() => {
      themeRgbs = readThemeRgbs();
    });
    mutationObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'style'],
    });

    const particleCount = quality === 'L2' ? 12 : 24;
    const maxTrailPoints = quality === 'L2' ? 10 : 20;

    const particles: Particle[] = particlesOn
      ? Array.from({ length: particleCount }, (_, idx) => {
          const seedA = ((idx * 37) % 100) / 100;
          const seedB = ((idx * 53 + 17) % 100) / 100;
          const seedC = ((idx * 71 + 31) % 100) / 100;
          return {
            x: seedA * width,
            y: seedB * height,
            vx: (seedC - 0.5) * (particleStyle === 'embers' ? 0.5 : 0.25),
            vy:
              particleStyle === 'flour' || particleStyle === 'leaves'
                ? 0.25 + seedA * 0.42
                : -(0.3 + seedB * 0.52),
            size: particleStyle === 'bubbles' ? 3 + seedC * 4.5 : 1.8 + seedC * 3,
            alpha: 0.22 + seedA * 0.32,
            phase: idx * 0.65,
            colorIdx: idx % 3,
          };
        })
      : [];

    let trailPoints: TrailPoint[] = [];
    let trailSeed = 0;
    let lastTrailTime = 0;

    const unsubPointer = trailOn
      ? subscribePointer((pt) => {
          const now = performance.now();
          if (now - lastTrailTime < 24) return;
          lastTrailTime = now;
          trailSeed += 1;
          trailPoints = [
            ...trailPoints,
            createTrailPoint(pt.x, pt.y, trailShape, trailSeed),
          ].slice(-maxTrailPoints);
        })
      : () => {};

    let confettiPool: ConfettiPiece[] = [];
    const unsubConfetti = confettiAllowed
      ? subscribeConfettiBurst((cx, cy) => {
          const pieces: ConfettiPiece[] = Array.from({ length: 26 }, (_, idx) => {
            const angle = (((idx * 360) / 26 + (idx % 3) * 7) * Math.PI) / 180;
            const speed = 180 + (idx % 5) * 65;
            return {
              x: cx,
              y: cy,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 120,
              size: 6 + (idx % 4) * 2,
              rot: idx * 24,
              vRot: ((idx % 2 === 0 ? 1 : -1) * 240),
              life: 1.15,
              colorIdx: idx % 3,
            };
          });
          confettiPool = [...confettiPool, ...pieces].slice(-52);
        })
      : () => {};

    const unsubTick = subscribeSharedTick((now, dt) => {
      const pointerIdle = now - pointerState.lastMoveMs > 1000;
      const hasWork =
        particlesOn ||
        (trailOn && (trailPoints.length > 0 || !pointerIdle)) ||
        confettiPool.length > 0;

      if (!hasWork) {
        if (isDirty) {
          ctx.clearRect(0, 0, width, height);
          isDirty = false;
        }
        return;
      }

      isDirty = true;
      ctx.clearRect(0, 0, width, height);

      if (particlesOn) {
        for (const p of particles) {
          p.x += p.vx + Math.sin(now * 0.0008 + p.phase) * 0.22;
          p.y += p.vy;

          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;

          const rgb = themeRgbs[p.colorIdx] ?? themeRgbs[1];
          ctx.fillStyle = `rgb(${rgb} / ${p.alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          if (particleStyle === 'bubbles') {
            ctx.strokeStyle = `rgb(${rgb} / ${p.alpha})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          } else {
            ctx.fill();
          }
        }
      }

      if (trailOn && trailPoints.length > 0) {
        trailPoints = stepTrailPoints(trailPoints, dt);
        for (const pt of trailPoints) {
          const rgb = themeRgbs[1];
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate((pt.rotation * Math.PI) / 180);
          ctx.fillStyle = `rgb(${rgb} / ${(pt.life * 0.55).toFixed(2)})`;
          ctx.beginPath();
          if (pt.shape === 'spark') {
            ctx.rect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
          } else if (pt.shape === 'petal') {
            ctx.ellipse(0, 0, pt.size * 1.1, pt.size * 0.55, 0, 0, Math.PI * 2);
          } else {
            ctx.arc(0, 0, pt.size * 0.65, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.restore();
        }
      }

      if (confettiPool.length > 0) {
        const nextConfetti: ConfettiPiece[] = [];
        for (const c of confettiPool) {
          const life = c.life - dt;
          if (life <= 0) continue;
          const vy = c.vy + 460 * dt;
          const x = c.x + c.vx * dt;
          const y = c.y + vy * dt;
          const rot = c.rot + c.vRot * dt;
          const rgb = themeRgbs[c.colorIdx] ?? themeRgbs[0];

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate((rot * Math.PI) / 180);
          ctx.fillStyle = `rgb(${rgb} / ${Math.min(1, life).toFixed(2)})`;
          ctx.fillRect(-c.size * 0.5, -c.size * 0.35, c.size, c.size * 0.7);
          ctx.restore();

          nextConfetti.push({ ...c, x, y, vy, rot, life });
        }
        confettiPool = nextConfetti;
      }
    });

    return () => {
      unsubTick();
      unsubPointer();
      unsubConfetti();
      unsubViewport();
      mutationObs.disconnect();
    };
  }, [enabled, particlesOn, trailOn, confettiAllowed, quality, tier]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[40] h-full w-full"
    />
  );
}
