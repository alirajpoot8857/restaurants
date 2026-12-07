'use client';

import React, { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';
import { ensureGsapRegistered } from '@/lib/gsap';

const DynamicPlateRoulette = dynamic(
  () => import('./PlateRoulette').then((m) => m.PlateRoulette),
  { ssr: false }
);

export const NameWall = React.memo(function NameWall() {
  const tier = useMotionTierContext();
  const [sectionRef, sectionInView] = useInView<HTMLElement>({ rootMargin: '250px', once: false });
  const rowOneRef = useRef<HTMLDivElement>(null);
  const rowTwoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || tier === 'reduced') return;
    const gsap = ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.5,
          fastScrollEnd: true,
        },
      });
      if (rowOneRef.current) {
        tl.fromTo(rowOneRef.current, { xPercent: -4 }, { xPercent: -24, ease: 'none' }, 0);
      }
      if (rowTwoRef.current) {
        tl.fromTo(rowTwoRef.current, { xPercent: -24 }, { xPercent: -4, ease: 'none' }, 0);
      }
    }, el);

    return () => {
      ctx.revert();
    };
  }, [tier, sectionRef]);

  if (!RESTAURANT_CONFIG.features.nameWall) return null;

  const { nameWall, features } = RESTAURANT_CONFIG;

  return (
    <section
      ref={sectionRef}
      aria-label="Popular dish names"
      className="perf-section relative py-14 sm:py-20 bg-bg text-ink overflow-x-clip select-none"
    >
      <div className="mx-auto max-w-5xl px-4 text-center mb-8">
        <p className="font-script text-2xl sm:text-3xl text-primary">
          {nameWall.promptLine}
        </p>
      </div>

      <div className="perf-strip space-y-3 sm:space-y-4">
        <div ref={rowOneRef} className="flex w-max items-center gap-8 whitespace-nowrap">
          {[...nameWall.rowOne, ...nameWall.rowOne].map((dish, idx) => (
            <span
              key={`r1-${dish}-${idx}`}
              className="font-display font-bold tracking-tight uppercase [font-size:clamp(2.25rem,6vw,5.25rem)] text-ink/90 hover:text-primary transition-colors"
            >
              {dish}
            </span>
          ))}
        </div>

        <div ref={rowTwoRef} className="flex w-max items-center gap-8 whitespace-nowrap">
          {[...nameWall.rowTwo, ...nameWall.rowTwo].map((dish, idx) => (
            <span
              key={`r2-${dish}-${idx}`}
              className="font-display font-bold tracking-tight uppercase [font-size:clamp(2.25rem,6vw,5.25rem)] text-stroke-ink text-transparent hover:text-primary transition-colors"
            >
              {dish}
            </span>
          ))}
        </div>
      </div>

      {features.plateRoulette && sectionInView && <DynamicPlateRoulette />}
    </section>
  );
});
