'use client';

import { useEffect, useRef } from 'react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { triggerConfettiBurst } from '@/lib/perf/confettiBus';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export function KonamiEasterEgg() {
  const tier = useMotionTierContext();
  const indexRef = useRef(0);
  const enabled = tier !== 'reduced' && RESTAURANT_CONFIG.features.konamiEasterEgg;

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const expected = KONAMI[indexRef.current];
      if (key === expected) {
        indexRef.current += 1;
        if (indexRef.current === KONAMI.length) {
          indexRef.current = 0;
          triggerConfettiBurst(window.innerWidth * 0.3, window.innerHeight * 0.35);
          triggerConfettiBurst(window.innerWidth * 0.7, window.innerHeight * 0.35);
        }
      } else {
        indexRef.current = key === KONAMI[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);

  return null;
}
