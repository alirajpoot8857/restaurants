'use client';

import React from 'react';
import { m } from 'framer-motion';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useQuality } from '@/hooks/useQuality';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useInView } from '@/hooks/useInView';

export function ShineSweep({ onHoverOnly = false }: { onHoverOnly?: boolean }) {
  const tier = useMotionTierContext();
  const quality = useQuality();
  const [ref, inView] = useInView<HTMLSpanElement>({ rootMargin: '120px', once: true });

  if (
    tier !== 'full' ||
    quality === 'L0' ||
    !RESTAURANT_CONFIG.features.shineSweep
  ) {
    return null;
  }

  return (
    <m.span
      ref={ref}
      aria-hidden="true"
      initial={{ x: '-140%' }}
      animate={!onHoverOnly && inView ? { x: '240%' } : undefined}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-22deg] bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-70 group-hover:translate-x-[420%] group-hover:transition-transform group-hover:duration-700"
    />
  );
}
