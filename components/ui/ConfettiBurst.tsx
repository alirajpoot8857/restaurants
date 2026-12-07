'use client';

import { useEffect, useRef } from 'react';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { triggerConfettiBurst } from '@/lib/perf/confettiBus';

interface ConfettiBurstProps {
  active: boolean;
  onComplete?: () => void;
}

/**
 * Triggers confetti in the single pooled AmbientEffectsCanvas (zero DOM confetti nodes).
 */
export function ConfettiBurst({ active, onComplete }: ConfettiBurstProps) {
  const tier = useMotionTierContext();
  const anchorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!active) return;
    if (tier !== 'reduced') {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (rect && (rect.width > 0 || rect.left > 0)) {
        triggerConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      } else {
        triggerConfettiBurst();
      }
    }
    const t = window.setTimeout(() => {
      onComplete?.();
    }, 950);
    return () => window.clearTimeout(t);
  }, [active, tier, onComplete]);

  return <span ref={anchorRef} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2" />;
}
