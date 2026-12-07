'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';
import { SafeImage } from '@/components/ui/SafeImage';
import { SplitText } from '@/components/ui/SplitText';
import { OdometerNumber } from '@/components/ui/OdometerNumber';
import { MOTION_EASINGS } from '@/lib/motion';

export const Reviews = React.memo(function Reviews() {
  const tier = useMotionTierContext();
  const [sectionRef, sectionInView] = useInView<HTMLElement>({ rootMargin: '150px', once: false });
  const { reviews } = RESTAURANT_CONFIG;
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-advance only while section is in view and not paused
  useEffect(() => {
    if (!sectionInView || paused || tier === 'reduced' || reviews.items.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % reviews.items.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [sectionInView, paused, tier, reviews.items.length]);

  if (!RESTAURANT_CONFIG.features.reviews || reviews.items.length === 0) return null;

  const current = reviews.items[activeIdx] ?? reviews.items[0];
  const ringCirc = 2 * Math.PI * 29;
  const activeAttr = sectionInView && !paused && tier !== 'reduced' ? 'true' : 'false';

  return (
    <section
      ref={sectionRef}
      data-active={activeAttr}
      className="perf-section relative py-20 sm:py-28 bg-bg text-ink overflow-hidden"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
            {reviews.eyebrow}
          </span>
          <SplitText
            as="h2"
            text={reviews.title}
            mode="words"
            blurFlip
            className="mt-2 font-display text-4xl sm:text-5xl font-bold"
          />
          <p className="mt-2 text-base text-ink-muted">{reviews.subtitle}</p>
        </div>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          className="relative mt-10 rounded-card border border-borderc bg-surface p-7 sm:p-12 shadow-editorial [perspective:1200px]"
        >
          <Quote
            aria-hidden="true"
            className="absolute top-6 right-7 h-14 w-14 text-primary/15"
          />

          <AnimatePresence mode="wait">
            <m.div
              key={current.id}
              initial={
                tier === 'reduced'
                  ? { opacity: 1 }
                  : { opacity: 0, rotateY: 16, scale: 0.96 }
              }
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={
                tier === 'reduced'
                  ? { opacity: 1 }
                  : { opacity: 0, rotateY: -16, scale: 0.96 }
              }
              transition={{ duration: 0.4, ease: MOTION_EASINGS.editorial }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div
                  className="flex items-center gap-1.5"
                  aria-label={`${current.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <m.span
                      key={i}
                      initial={tier === 'reduced' ? false : { scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: i * 0.05, duration: 0.22 }}
                    >
                      <Star
                        className={`h-5 w-5 ${
                          i < current.rating
                            ? 'fill-accent text-accent'
                            : 'text-borderc'
                        }`}
                      />
                    </m.span>
                  ))}
                </div>

                <span className="font-mono text-sm font-bold text-primary">
                  <OdometerNumber value={current.rating.toFixed(1)} /> / 5.0
                </span>
              </div>

              <blockquote className="font-display text-xl sm:text-3xl leading-snug text-ink">
                “
                {current.quote.split(' ').map((word, wIdx) => (
                  <m.span
                    key={`${current.id}-${wIdx}`}
                    initial={tier === 'reduced' ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: tier === 'reduced' ? 0 : Math.min(wIdx * 0.024, 0.5),
                    }}
                    className="inline-block mr-[0.28em]"
                  >
                    {word}
                  </m.span>
                ))}
                ”
              </blockquote>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 flex items-center justify-center">
                    <svg
                      viewBox="0 0 64 64"
                      className="absolute inset-0 h-full w-full -rotate-90 text-accent"
                      aria-hidden="true"
                    >
                      <circle
                        cx="32"
                        cy="32"
                        r="29"
                        fill="none"
                        stroke="var(--color-border)"
                        strokeWidth="2.5"
                      />
                      {tier !== 'reduced' && !paused && sectionInView && (
                        <m.circle
                          key={current.id}
                          cx="32"
                          cy="32"
                          r="29"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeDasharray={ringCirc}
                          initial={{ strokeDashoffset: ringCirc }}
                          animate={{ strokeDashoffset: 0 }}
                          transition={{ duration: 5.2, ease: 'linear' }}
                        />
                      )}
                    </svg>
                    <div className="relative h-12 w-12 overflow-hidden rounded-full">
                      <SafeImage
                        src={current.avatar}
                        alt={current.author}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-ink">
                      {current.author}
                    </p>
                    <p className="text-xs text-ink-muted">{current.role}</p>
                  </div>
                </div>

                <span className="rounded-pill bg-bg border border-borderc px-3.5 py-1 text-xs font-medium text-ink-muted">
                  Ordered: <strong className="text-primary">{current.dishOrdered}</strong>
                </span>
              </div>
            </m.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between border-t border-borderc pt-5">
            <div className="flex items-center gap-2">
              {reviews.items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Show review ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    idx === activeIdx ? 'w-8 bg-primary' : 'w-2.5 bg-borderc'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setActiveIdx(
                    (activeIdx - 1 + reviews.items.length) % reviews.items.length
                  )
                }
                aria-label="Previous review"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-borderc bg-bg hover:bg-primary hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIdx((activeIdx + 1) % reviews.items.length)}
                aria-label="Next review"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-borderc bg-bg hover:bg-primary hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {reviews.marqueeQuotes.length > 0 && (
        <div className="perf-strip hidden md:block mt-12 space-y-3 overflow-x-clip select-none">
          <div className="flex w-max gap-5 css-loop animate-marquee-left hover:[animation-play-state:paused]">
            {[...reviews.marqueeQuotes, ...reviews.marqueeQuotes].map((quote, idx) => (
              <span
                key={`mq-a-${idx}`}
                className="rounded-pill border border-borderc bg-surface px-5 py-2 text-sm font-medium text-ink"
              >
                {quote}
              </span>
            ))}
          </div>
          <div className="flex w-max gap-5 css-loop animate-marquee-right hover:[animation-play-state:paused]">
            {[...reviews.marqueeQuotes, ...reviews.marqueeQuotes].map((quote, idx) => (
              <span
                key={`mq-b-${idx}`}
                className="rounded-pill border border-borderc bg-bg px-5 py-2 text-sm font-medium text-ink-muted"
              >
                {quote}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
});
