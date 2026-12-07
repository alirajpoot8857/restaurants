'use client';

import React from 'react';
import { m } from 'framer-motion';
import { MOTION_EASINGS } from '@/lib/motion';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';

interface MarkerHighlightProps {
  children: React.ReactNode;
  delay?: number;
}

export function MarkerHighlight({ children, delay = 0.15 }: MarkerHighlightProps) {
  const tier = useMotionTierContext();
  const [ref, inView] = useInView<HTMLSpanElement>({ rootMargin: '80px', once: true });

  return (
    <span ref={ref} className="relative inline-block px-1.5 mx-0.5">
      <m.span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0.5 top-1/3 bg-accent/35 -z-0 rounded-sm origin-left"
        initial={tier === 'reduced' ? { scaleX: 1 } : { scaleX: 0 }}
        animate={inView || tier === 'reduced' ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{
          duration: tier === 'reduced' ? 0 : 0.7,
          delay,
          ease: MOTION_EASINGS.editorial,
        }}
      />
      <span className="relative z-10 font-semibold text-ink">{children}</span>
    </span>
  );
}
