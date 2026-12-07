'use client';

import React from 'react';
import { m } from 'framer-motion';
import { DividerStyle } from '@/config/themes';
import { resolveThemeFeatures } from '@/lib/theme-vars';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';

interface SectionDividerProps {
  fillClass?: string;
  bgClass?: string;
  flip?: boolean;
  styleOverride?: DividerStyle;
}

export function SectionDivider({
  fillClass = 'text-surface',
  bgClass = 'bg-bg',
  flip = false,
  styleOverride,
}: SectionDividerProps) {
  const tier = useMotionTierContext();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '150px', once: false });
  const { divider } = resolveThemeFeatures();
  const activeStyle = styleOverride ?? divider;

  return (
    <m.div
      ref={ref}
      data-active={inView && tier !== 'reduced' ? 'true' : 'false'}
      initial={tier === 'reduced' ? false : { y: 8, opacity: 0.85 }}
      animate={inView || tier === 'reduced' ? { y: 0, opacity: 1 } : { y: 8, opacity: 0.85 }}
      transition={{ duration: 0.5 }}
      className={`w-full overflow-hidden leading-none select-none pointer-events-none ${bgClass} ${
        flip ? 'rotate-180' : ''
      }`}
      aria-hidden="true"
    >
      <div
        className={
          tier === 'full' && activeStyle === 'waves'
            ? 'animate-wave-shift css-loop w-[108%] -ml-[4%]'
            : 'w-full'
        }
      >
        {activeStyle === 'waves' && (
          <svg viewBox="0 0 1440 72" preserveAspectRatio="none" className={`w-full h-10 md:h-14 ${fillClass}`}>
            <path
              fill="currentColor"
              d="M0,32 C240,72 480,0 720,32 C960,64 1200,12 1440,36 L1440,72 L0,72 Z"
            />
          </svg>
        )}
        {activeStyle === 'scallops' && (
          <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className={`w-full h-8 md:h-11 ${fillClass}`}>
            <path
              fill="currentColor"
              d="M0,48 L0,24 Q45,0 90,24 Q135,0 180,24 Q225,0 270,24 Q315,0 360,24 Q405,0 450,24 Q495,0 540,24 Q585,0 630,24 Q675,0 720,24 Q765,0 810,24 Q855,0 900,24 Q945,0 990,24 Q1035,0 1080,24 Q1125,0 1170,24 Q1215,0 1260,24 Q1305,0 1350,24 Q1395,0 1440,24 L1440,48 Z"
            />
          </svg>
        )}
        {activeStyle === 'zigzag' && (
          <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className={`w-full h-7 md:h-10 ${fillClass}`}>
            <polygon
              fill="currentColor"
              points="0,40 0,20 40,0 80,20 120,0 160,20 200,0 240,20 280,0 320,20 360,0 400,20 440,0 480,20 520,0 560,20 600,0 640,20 680,0 720,20 760,0 800,20 840,0 880,20 920,0 960,20 1000,0 1040,20 1080,0 1120,20 1160,0 1200,20 1240,0 1280,20 1320,0 1360,20 1400,0 1440,20 1440,40"
            />
          </svg>
        )}
        {activeStyle === 'torn' && (
          <svg viewBox="0 0 1440 44" preserveAspectRatio="none" className={`w-full h-7 md:h-10 ${fillClass}`}>
            <path
              fill="currentColor"
              d="M0,44 L0,22 L90,14 L185,26 L260,11 L355,20 L440,9 L535,24 L640,12 L735,23 L830,8 L930,22 L1020,13 L1115,24 L1210,10 L1320,21 L1440,12 L1440,44 Z"
            />
          </svg>
        )}
      </div>
    </m.div>
  );
}

