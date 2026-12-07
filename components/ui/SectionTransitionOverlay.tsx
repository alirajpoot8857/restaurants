'use client';

import React from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { resolveThemeFeatures } from '@/lib/theme-vars';

export function SectionTransitionOverlay() {
  const { transitioning } = useSmoothScroll();
  const tier = useMotionTierContext();
  const { signatureTransition } = resolveThemeFeatures();

  if (tier === 'reduced') return null;

  const getShapeAnimation = () => {
    if (signatureTransition === 'circle') {
      return {
        initial: { clipPath: 'circle(0% at 50% 50%)' },
        animate: {
          clipPath: [
            'circle(0% at 50% 50%)',
            'circle(130% at 50% 50%)',
            'circle(0% at 50% 50%)',
          ],
        },
      };
    }
    if (signatureTransition === 'diagonal') {
      return {
        initial: { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' },
        animate: {
          clipPath: [
            'polygon(0 0, 0 0, 0 100%, 0 100%)',
            'polygon(0 0, 120% 0, 100% 100%, 0 100%)',
            'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)',
          ],
        },
      };
    }
    return {
      initial: { scaleY: 0 },
      animate: { scaleY: [0, 1, 0] },
    };
  };

  const anim = getShapeAnimation();

  return (
    <AnimatePresence>
      {transitioning && (
        <m.div
          aria-hidden="true"
          {...anim}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1], times: [0, 0.45, 1] }}
          className="pointer-events-none fixed inset-0 z-[68] origin-bottom bg-primary/20"
        />
      )}
    </AnimatePresence>
  );
}
