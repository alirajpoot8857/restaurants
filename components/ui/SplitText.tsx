'use client';

import React, { useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { MOTION_EASINGS, SplitMode, getFlipCharTransition, splitTextUnits } from '@/lib/motion';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';

interface SplitTextProps {
  text: string;
  mode?: SplitMode;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  blurFlip?: boolean;
}

export function SplitText({
  text,
  mode = 'words',
  as = 'p',
  className = '',
  delay = 0,
  stagger = 0.032,
  immediate = false,
  blurFlip = false,
}: SplitTextProps) {
  const tier = useMotionTierContext();
  const [containerRef, inView] = useInView<HTMLSpanElement>({ rootMargin: '120px', once: true });
  const [reverted, setReverted] = useState(false);

  const units = splitTextUnits(text, mode);
  const Tag = as;
  const shouldAnimate = immediate || inView;

  // Revert split spans to plain text after reveal completes to keep DOM node count lean
  useEffect(() => {
    if (!shouldAnimate || tier === 'reduced' || reverted) return;
    const effectiveStagger = tier === 'lite' ? Math.min(stagger, 0.015) : stagger;
    const totalMs = Math.ceil((delay + Math.min(units.length, 40) * effectiveStagger + 0.65) * 1000);
    const t = window.setTimeout(() => setReverted(true), totalMs);
    return () => window.clearTimeout(t);
  }, [shouldAnimate, tier, delay, stagger, units.length, reverted]);

  if (tier === 'reduced' || reverted) {
    return <Tag className={className}>{text}</Tag>;
  }

  const effectiveStagger = tier === 'lite' ? Math.min(stagger, 0.015) : stagger;
  const useBlurFlip = blurFlip && tier === 'full';

  return (
    <Tag className={className} aria-label={text}>
      <span
        ref={containerRef}
        className={`inline ${useBlurFlip ? '[perspective:600px]' : ''}`}
      >
        {units.map((unit, idx) => {
          if (unit.isSpace) {
            return (
              <span key={unit.id} aria-hidden="true">
                {unit.value}
              </span>
            );
          }

          const transition = useBlurFlip
            ? {
                ...getFlipCharTransition(idx, effectiveStagger),
                delay: delay + idx * effectiveStagger,
              }
            : {
                duration: 0.52,
                delay: delay + idx * effectiveStagger,
                ease: MOTION_EASINGS.editorial,
              };

          return (
            <span
              key={unit.id}
              aria-hidden="true"
              className="inline-block overflow-hidden align-bottom"
            >
              <m.span
                className="inline-block"
                initial={{ y: '100%', opacity: 0 }}
                animate={
                  shouldAnimate
                    ? { y: '0%', opacity: 1, rotateX: 0 }
                    : useBlurFlip
                    ? { y: '90%', opacity: 0, rotateX: -60 }
                    : { y: '100%', opacity: 0 }
                }
                transition={transition}
              >
                {unit.value}
              </m.span>
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
