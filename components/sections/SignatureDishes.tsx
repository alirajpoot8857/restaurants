'use client';

import React, { useEffect, useRef } from 'react';
import { m } from 'framer-motion';
import { Clock, Flame } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';
import { ensureGsapRegistered } from '@/lib/gsap';
import { SafeImage } from '@/components/ui/SafeImage';
import { TiltCard } from '@/components/ui/TiltCard';
import { SplitText } from '@/components/ui/SplitText';
import { OdometerNumber } from '@/components/ui/OdometerNumber';

/**
 * Refactored SignatureDishes:
 * - Single GSAP timeline + pinned horizontal scroll (desktop >= 768px)
 * - scrub: 0.5, anticipatePin: 1, fastScrollEnd: true, invalidateOnRefresh: true
 * - gsap.quickTo for velocity skew (zero per-frame tweens)
 * - Zero setState inside onUpdate (progress bar & active card classes updated via DOM refs)
 * - Disables ScrollTrigger automatically when off-screen via shared useInView
 */
export const SignatureDishes = React.memo(function SignatureDishes() {
  const tier = useMotionTierContext();
  const [sectionRef, sectionInView] = useInView<HTMLElement>({ rootMargin: '250px', once: false });
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const dishes = RESTAURANT_CONFIG.signatureDishes.items;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !trackRef.current || tier === 'reduced' || dishes.length === 0) {
      return;
    }

    const gsap = ensureGsapRegistered();
    const mm = gsap.matchMedia();

    const updateActiveVisuals = (progress: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.08, progress)})`;
      }
      const activeIdx = Math.min(dishes.length - 1, Math.floor(progress * dishes.length));
      dotRefs.current.forEach((dot, i) => {
        if (!dot) return;
        dot.style.width = i === activeIdx ? '24px' : '8px';
        dot.style.opacity = i === activeIdx ? '1' : '0.45';
      });
      if (tier === 'full') {
        cardRefs.current.forEach((card, i) => {
          if (!card) return;
          card.style.transform = i === activeIdx ? 'scale(1)' : 'scale(0.94)';
          card.style.opacity = i === activeIdx ? '1' : '0.78';
        });
      }
    };

    const ctx = gsap.context(() => {
      mm.add('(min-width: 768px)', () => {
        const track = trackRef.current;
        if (!track) return;

        const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 96);

        const skewSetter = gsap.quickTo(track, 'skewX', {
          duration: 0.3,
          ease: 'power3.out',
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: () => `+=${Math.max(900, getDistance())}`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              updateActiveVisuals(self.progress);
              if (tier !== 'full') return;
              const v = self.getVelocity();
              skewSetter(Math.max(-5, Math.min(5, v / 350)));
            },
          },
        });

        tl.to(track, { x: () => -getDistance(), ease: 'none' });
      });
    }, el);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [tier, dishes.length, sectionRef]);

  if (!RESTAURANT_CONFIG.features.signatureDishes || dishes.length === 0) return null;

  const { signatureDishes } = RESTAURANT_CONFIG;

  return (
    <section
      id="signatures"
      ref={sectionRef}
      data-active={sectionInView && tier !== 'reduced' ? 'true' : 'false'}
      className="perf-section relative bg-bg text-ink py-16 md:py-0 overflow-x-clip"
    >
      <div className="md:min-h-[100svh] flex flex-col justify-center">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 mb-6 md:mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
            {signatureDishes.eyebrow}
          </span>
          <div className="mt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <SplitText
              as="h2"
              text={signatureDishes.title}
              mode="words"
              blurFlip
              className="font-display text-4xl sm:text-5xl font-bold"
            />
            <p className="text-sm sm:text-base text-ink-muted max-w-md">
              {signatureDishes.subtitle}
            </p>
          </div>
        </div>

        <div
          ref={trackRef}
          data-cursor="drag"
          className="flex gap-6 px-4 sm:px-6 lg:px-12 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none pb-4 md:pb-0"
        >
          {dishes.map((dish, idx) => (
            <div
              key={dish.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="w-[84vw] sm:w-[60vw] md:w-[420px] lg:w-[460px] shrink-0 snap-center transition-all duration-300"
            >
              <TiltCard className="group h-full rounded-card border border-borderc bg-surface p-5 shadow-editorial">
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -top-3 -left-2 z-20 font-display text-6xl font-bold text-primary/25 select-none pointer-events-none"
                  >
                    {dish.number}
                  </span>

                  <div className="absolute top-3 right-3 z-20 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white shadow-md transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                    <span className="font-display text-sm font-bold text-center leading-tight">
                      {dish.currency}
                      <OdometerNumber value={dish.price} />
                    </span>
                  </div>

                  {tier === 'full' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-20 flex gap-3 opacity-0 group-hover:opacity-80 transition-opacity duration-300 text-accent"
                    >
                      <span className="h-6 w-0.5 rounded-full bg-current animate-pulse css-loop" />
                      <span className="h-8 w-0.5 rounded-full bg-current animate-pulse css-loop" />
                    </div>
                  )}

                  <div
                    data-cursor="drag"
                    className="relative aspect-[4/3] w-full overflow-hidden rounded-xl"
                  >
                    <SafeImage
                      src={dish.image}
                      alt={dish.name}
                      fill
                      sizes="(max-width: 768px) 84vw, 440px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105 group-hover:rotate-1"
                    />
                  </div>
                </div>

                <div className="-mt-6 relative z-10 mx-2 rounded-xl bg-bg/95 border border-borderc p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                      {dish.subtitle}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-ink-muted">
                      <Clock className="h-3 w-3 text-primary" />
                      {dish.prepTime}
                    </span>
                  </div>

                  <h3 className="mt-1 font-display text-2xl font-bold text-ink leading-tight">
                    {dish.name}
                  </h3>
                  <p className="mt-2 text-sm text-ink-muted line-clamp-2">
                    {dish.description}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-xs text-ink-muted border-t border-borderc/60 pt-2.5">
                    <div className="flex items-center gap-1" aria-label={`Spice level ${dish.spiceLevel} of 5`}>
                      {Array.from({ length: 5 }).map((_, sIdx) => (
                        <m.span
                          key={sIdx}
                          initial={tier === 'reduced' ? false : { scale: 0.5, opacity: 0 }}
                          whileInView={{ scale: 1, opacity: 1 }}
                          viewport={{ once: true, amount: 'some' }}
                          transition={{ delay: sIdx * 0.04 }}
                        >
                          <Flame
                            className={`h-3.5 w-3.5 ${
                              sIdx < dish.spiceLevel
                                ? 'text-primary fill-primary'
                                : 'text-borderc'
                            }`}
                          />
                        </m.span>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      {dish.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-pill bg-secondary/15 px-2 py-0.5 text-[10px] font-bold uppercase text-secondary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4 mx-auto w-full max-w-7xl px-6 lg:px-8 mt-6">
          <div className="relative h-1 flex-1 rounded-full bg-borderc/60 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-primary origin-left"
              style={{ transform: 'scaleX(0.08)' }}
            />
          </div>
          <div className="flex items-center gap-1.5">
            {dishes.map((d, i) => (
              <span
                key={d.id}
                ref={(el) => {
                  dotRefs.current[i] = el;
                }}
                style={{ width: i === 0 ? '24px' : '8px', opacity: i === 0 ? '1' : '0.45' }}
                className="h-2 rounded-full bg-primary transition-all duration-300"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
