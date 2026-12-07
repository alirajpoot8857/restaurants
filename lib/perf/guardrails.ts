'use client';

import { ScrollTrigger } from '@/lib/gsap';

let lenisCount = 0;
let tickerDriverCount = 0;

export function registerLenisInstance(): () => void {
  lenisCount += 1;
  if (process.env.NODE_ENV === 'development' && lenisCount > 1) {
    console.error(`[PerfGuardrail] Detected ${lenisCount} active Lenis instances (max 1 allowed).`);
  }
  return () => {
    lenisCount = Math.max(0, lenisCount - 1);
  };
}

export function registerTickerDriver(): () => void {
  tickerDriverCount += 1;
  if (process.env.NODE_ENV === 'development' && tickerDriverCount > 1) {
    console.error(
      `[PerfGuardrail] Detected ${tickerDriverCount} ticker driver groups (only 1 allowed).`
    );
  }
  return () => {
    tickerDriverCount = Math.max(0, tickerDriverCount - 1);
  };
}

export function runDevGuardrailAudit(): void {
  if (process.env.NODE_ENV !== 'development' || typeof document === 'undefined') return;

  const activeTriggers = ScrollTrigger.getAll().filter((t) => t.isActive).length;
  if (activeTriggers > 20) {
    console.error(
      `[PerfGuardrail] ${activeTriggers} active ScrollTriggers detected (target <= 20).`
    );
  }

  const canvases = document.querySelectorAll('canvas').length;
  if (canvases > 1) {
    console.error(`[PerfGuardrail] ${canvases} <canvas> elements detected (max 1 allowed).`);
  }
}
