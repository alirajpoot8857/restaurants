'use client';

import { useEffect, useState } from 'react';
import { subscribeViewport } from '@/lib/perf/runtimeStore';

export type AnimationTier = 'full' | 'lite' | 'reduced';

interface NavigatorExtended extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
  };
}

function evaluateTier(): AnimationTier {
  if (typeof window === 'undefined') return 'lite';

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedQuery.matches) return 'reduced';

  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const smallScreen = window.innerWidth < 768;

  const nav = navigator as NavigatorExtended;
  const lowCores =
    typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2;
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
  const saveData = Boolean(nav.connection?.saveData);

  if (coarsePointer || smallScreen || lowCores || lowMemory || saveData) {
    return 'lite';
  }

  return 'full';
}

/**
 * Returns "full" | "lite" | "reduced".
 * Defaults to "lite" during SSR and resolves inside useEffect to prevent hydration mismatch.
 */
export function useAnimationTier(): AnimationTier {
  const [tier, setTier] = useState<AnimationTier>('lite');

  useEffect(() => {
    const update = () => {
      setTier((prev) => {
        const next = evaluateTier();
        return prev === next ? prev : next;
      });
    };

    update();

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerMq = window.matchMedia('(pointer: coarse)');

    const onMediaChange = () => update();
    reducedMq.addEventListener('change', onMediaChange);
    pointerMq.addEventListener('change', onMediaChange);
    const unsubViewport = subscribeViewport(update);

    return () => {
      reducedMq.removeEventListener('change', onMediaChange);
      pointerMq.removeEventListener('change', onMediaChange);
      unsubViewport();
    };
  }, []);

  return tier;
}
