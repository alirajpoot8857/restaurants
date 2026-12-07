'use client';

import React, { useEffect, useRef } from 'react';
import { m } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { useInView } from '@/hooks/useInView';
import { useQuality } from '@/hooks/useQuality';
import { ensureGsapRegistered } from '@/lib/gsap';
import { SafeImage } from '@/components/ui/SafeImage';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SplitText } from '@/components/ui/SplitText';
import { OdometerNumber } from '@/components/ui/OdometerNumber';
import { MOTION_EASINGS } from '@/lib/motion';

export const ChefsSpecial = React.memo(function ChefsSpecial() {
  const tier = useMotionTierContext();
  const quality = useQuality();
  const { scrollToTarget } = useSmoothScroll();
  const { chefsSpecial, currencySymbol, features } = RESTAURANT_CONFIG;

  const [sectionRef, sectionInView] = useInView<HTMLElement>({ rootMargin: '220px', once: false });
  const [priceRef, priceInView] = useInView<HTMLDivElement>({ rootMargin: '80px', once: true });
  const imageZoomRef = useRef<HTMLDivElement>(null);
  const stickerRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || tier !== 'full') return;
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
      if (imageZoomRef.current) {
        tl.fromTo(imageZoomRef.current, { scale: 1 }, { scale: 1.12, ease: 'none' }, 0);
      }
      if (stickerRef.current) {
        tl.to(stickerRef.current, { rotation: 240, ease: 'none' }, 0);
      }
    }, el);

    return () => {
      ctx.revert();
    };
  }, [tier, sectionRef]);

  if (!features.chefsSpecial) return null;

  const allowSpotlight = tier === 'full' && features.spotlightReveal && quality !== 'L0';
  const displayPrice = priceInView || tier === 'reduced' ? chefsSpecial.price : 0;

  return (
    <section
      ref={sectionRef}
      data-active={sectionInView && tier !== 'reduced' ? 'true' : 'false'}
      onPointerEnter={() => {
        if (allowSpotlight && sectionRef.current) {
          rectRef.current = sectionRef.current.getBoundingClientRect();
        }
      }}
      onPointerMove={(e) => {
        if (!allowSpotlight || !spotRef.current || !sectionRef.current) return;
        const rect = rectRef.current ?? sectionRef.current.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / (rect.width || 1)) * 100;
        const py = ((e.clientY - rect.top) / (rect.height || 1)) * 100;
        spotRef.current.style.background = `radial-gradient(420px circle at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgb(var(--rgb-accent) / 0.16), transparent 65%)`;
      }}
      onPointerLeave={() => {
        rectRef.current = null;
      }}
      className="perf-section relative py-20 sm:py-28 bg-ink text-bg overflow-hidden"
    >
      {allowSpotlight && (
        <div
          ref={spotRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        />
      )}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 relative">
            <m.div
              initial={
                tier === 'reduced'
                  ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
                  : { clipPath: 'inset(6% 6% 6% 6%)', opacity: 0.8 }
              }
              whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.85, ease: MOTION_EASINGS.editorial }}
              className="relative aspect-[4/3] w-full overflow-hidden rounded-card border border-bg/15 shadow-editorial"
            >
              <div ref={imageZoomRef} className="relative h-full w-full">
                <SafeImage
                  src={chefsSpecial.image}
                  alt={chefsSpecial.alt}
                  fill
                  sizes="(max-width: 1024px) 94vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
              />
            </m.div>

            {/* CSS-keyframe orbiting ingredient pills (paused when off-screen via data-active) */}
            {tier === 'full' && quality !== 'L0' && (
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute inset-0"
              >
                {chefsSpecial.orbitLabels.map((lbl, idx) => (
                  <span
                    key={lbl}
                    style={{ animationDelay: `${idx * 1.1}s` }}
                    className={`css-loop animate-orbit-float absolute rounded-pill border border-bg/25 bg-ink/90 px-3 py-1 text-[11px] font-semibold text-accent shadow-md ${
                      idx === 0
                        ? '-top-3 left-6'
                        : idx === 1
                        ? 'bottom-8 -left-4'
                        : '-bottom-3 right-8'
                    }`}
                  >
                    {lbl}
                  </span>
                ))}
              </div>
            )}

            <div
              ref={stickerRef}
              aria-hidden="true"
              className={`absolute -top-6 -right-3 sm:right-6 flex h-28 w-28 items-center justify-center rounded-full bg-accent text-ink shadow-editorial ${
                tier !== 'reduced' ? 'animate-spin-slow css-loop' : ''
              }`}
            >
              <svg viewBox="0 0 120 120" className="h-full w-full">
                <defs>
                  <path
                    id="special-sticker-ring"
                    d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                  />
                </defs>
                <text fill="currentColor" fontSize="9.8" fontWeight="800" letterSpacing="2">
                  <textPath href="#special-sticker-ring">{chefsSpecial.badge}</textPath>
                </text>
              </svg>
              <Sparkles className="absolute h-6 w-6 text-ink" />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-pill bg-primary px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white">
              {chefsSpecial.eyebrow}
            </span>

            <SplitText
              as="h2"
              text={chefsSpecial.title}
              mode="words"
              blurFlip
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-bg leading-tight"
            />

            <p className="font-script text-2xl sm:text-3xl text-accent">
              {chefsSpecial.subtitle}
            </p>

            <p className="text-base sm:text-lg text-bg/80 leading-relaxed">
              {chefsSpecial.description}
            </p>

            <div className="flex flex-wrap gap-2.5">
              {chefsSpecial.highlights.map((item) => (
                <span
                  key={item}
                  className="rounded-pill border border-bg/20 bg-bg/10 px-3.5 py-1 text-xs font-medium text-bg"
                >
                  {item}
                </span>
              ))}
            </div>

            <div
              ref={priceRef}
              className="flex flex-wrap items-center justify-between gap-6 border-t border-bg/15 pt-6"
            >
              <div>
                <p className="text-xs uppercase tracking-widest text-bg/60">
                  {chefsSpecial.servingNote}
                </p>
                <p className="font-display text-4xl sm:text-5xl font-bold text-accent">
                  {currencySymbol}
                  <OdometerNumber value={displayPrice} />
                </p>
              </div>

              {features.reservation && (
                <MagneticButton
                  onClick={() => scrollToTarget('#reserve')}
                  className="rounded-button bg-accent px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-ink hover:brightness-105"
                >
                  Book Tonight’s Table
                </MagneticButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
