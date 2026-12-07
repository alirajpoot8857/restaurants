'use client';

import React from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';

interface SplitFlapTextProps {
  text: string;
  className?: string;
}

export function SplitFlapText({ text, className = '' }: SplitFlapTextProps) {
  const tier = useMotionTierContext();

  if (tier === 'reduced' || !RESTAURANT_CONFIG.features.splitFlap) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`relative inline-flex items-center ${className}`} aria-label={text}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-center [perspective:320px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={text}
            initial={{ rotateX: -75, opacity: 0.4 }}
            animate={{ rotateX: 0, opacity: 1 }}
            exit={{ rotateX: 75, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block origin-center"
          >
            {text}
          </m.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
