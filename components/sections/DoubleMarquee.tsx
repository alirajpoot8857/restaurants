'use client';

import React, { useState } from 'react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';
import { AccentDoodle } from '@/components/doodles/DoodleLibrary';

function MarqueeWord({
  word,
  outlined,
  fullTier,
}: {
  word: string;
  outlined: boolean;
  fullTier: boolean;
}) {
  return (
    <span className="inline-flex items-center px-5 sm:px-7">
      {fullTier ? (
        Array.from(word).map((ch, i) => (
          <span
            key={`${ch}-${i}`}
            className={`inline-block font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight transition-transform duration-200 hover:-translate-y-2 hover:scale-110 ${
              outlined ? 'text-stroke-ink text-transparent' : 'text-white'
            }`}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))
      ) : (
        <span
          className={`font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight ${
            outlined ? 'text-stroke-ink text-transparent' : 'text-white'
          }`}
        >
          {word}
        </span>
      )}
    </span>
  );
}

/**
 * Pure CSS-driven infinite marquee (zero per-frame JS loops).
 * Pauses automatically off-screen via data-active and on hover.
 */
export const DoubleMarquee = React.memo(function DoubleMarquee() {
  const tier = useMotionTierContext();
  const [ref, inView] = useInView<HTMLElement>({ rootMargin: '180px', once: false });
  const [hoverPaused, setHoverPaused] = useState(false);

  if (!RESTAURANT_CONFIG.features.marquees) return null;

  const isActive = inView && !hoverPaused && tier !== 'reduced';
  const rtl = RESTAURANT_CONFIG.dir === 'rtl';

  const renderTrack = (words: string[], outlined: boolean, reverse: boolean) => {
    const repeated = [...words, ...words];
    const dirReverse = rtl ? !reverse : reverse;
    return (
      <div
        className={`flex w-max items-center whitespace-nowrap css-loop ${
          dirReverse ? 'animate-marquee-right' : 'animate-marquee-left'
        }`}
      >
        {repeated.map((word, idx) => (
          <div key={`${word}-${idx}`} className="flex items-center">
            <MarqueeWord word={word} outlined={outlined} fullTier={tier === 'full'} />
            {idx % 2 === 1 ? (
              <AccentDoodle
                variant={idx % 4 === 1 ? 'pasta' : 'herb'}
                className={`w-6 h-6 sm:w-8 sm:h-8 ${
                  outlined ? 'text-primary' : 'text-accent'
                }`}
              />
            ) : (
              <span
                aria-hidden="true"
                className={`inline-block text-2xl sm:text-3xl css-loop animate-spin-slow ${
                  outlined ? 'text-primary' : 'text-accent'
                }`}
              >
                ✦
              </span>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <section
      ref={ref}
      data-active={isActive ? 'true' : 'false'}
      aria-label="Culinary highlights marquee"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      className="perf-section relative py-12 sm:py-16 overflow-x-clip bg-bg select-none"
    >
      <div className="perf-strip -mx-6 -rotate-2 bg-primary py-3.5 sm:py-4 shadow-md">
        {renderTrack(RESTAURANT_CONFIG.marquees.topWords, false, false)}
      </div>

      <div className="perf-strip -mx-6 mt-2 rotate-2 bg-surface border-y border-borderc py-3.5 sm:py-4 shadow-sm">
        {renderTrack(RESTAURANT_CONFIG.marquees.bottomWords, true, true)}
      </div>
    </section>
  );
});
