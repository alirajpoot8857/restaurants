'use client';

import React, { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowDown, Calendar, UtensilsCrossed } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { useOpenStatus } from '@/hooks/useOpenStatus';
import { useInView } from '@/hooks/useInView';
import { useQuality } from '@/hooks/useQuality';
import { ensureGsapRegistered } from '@/lib/gsap';
import { SafeImage } from '@/components/ui/SafeImage';
import { SplitText } from '@/components/ui/SplitText';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SplitFlapText } from '@/components/ui/SplitFlapText';
import { MOTION_EASINGS, subscribeSharedTick } from '@/lib/motion';
import { subscribePointer } from '@/lib/perf/runtimeStore';

/**
 * Isolated 1s-tick countdown card so Hero never re-renders every second.
 */
const HeroCountdownCard = React.memo(function HeroCountdownCard() {
  const openStatus = useOpenStatus();
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-4 rounded-card border border-white/20 bg-black/55 px-5 py-3">
      <div className="text-start">
        <p className="text-[11px] uppercase tracking-[0.18em] text-accent font-semibold">
          <SplitFlapText text={openStatus.mounted ? openStatus.headline : 'Checking hours'} />
        </p>
        <p className="text-xs text-white/80">
          {openStatus.mounted ? openStatus.detail : RESTAURANT_CONFIG.location.city}
        </p>
      </div>
      <div className="flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums">
        {[
          { val: openStatus.countdown.hours, unit: 'H' },
          { val: openStatus.countdown.minutes, unit: 'M' },
          { val: openStatus.countdown.seconds, unit: 'S' },
        ].map((seg, i) => (
          <React.Fragment key={seg.unit}>
            <div className="flex items-baseline gap-0.5 rounded-md bg-white/15 px-2.5 py-1 text-white border border-white/15">
              <SplitFlapText text={seg.val} />
              <span className="text-[10px] text-white/60">{seg.unit}</span>
            </div>
            {i < 2 && <span className="text-white/50">:</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
});

export const Hero = React.memo(function Hero() {
  const tier = useMotionTierContext();
  const quality = useQuality();
  const { scrollToTarget } = useSmoothScroll();
  const [inViewRef, isInView] = useInView<HTMLElement>({ rootMargin: '200px', once: false });

  const bgRef = useRef<HTMLDivElement>(null);
  const bgDepthRef = useRef<HTMLDivElement>(null);
  const cutoutsDepthRef = useRef<HTMLDivElement>(null);
  const contentDepthRef = useRef<HTMLDivElement>(null);
  const headlineWrapRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement | null>(null);
  const [shimmerActive, setShimmerActive] = useState(false);

  // Single GSAP timeline/triggers with visibility-gated enable/disable
  useEffect(() => {
    const el = inViewRef.current;
    if (!el || tier === 'reduced') return;
    const gsap = ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (tier === 'full') {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
            fastScrollEnd: true,
          },
        });

        if (bgRef.current) {
          tl.to(bgRef.current, { scale: 1.14, yPercent: 10, ease: 'none' }, 0);
        }
        if (headlineWrapRef.current) {
          tl.to(
            headlineWrapRef.current,
            { y: -48, scale: 1.03, opacity: 0.3, ease: 'none' },
            0
          );
        }
        const floatEls = gsap.utils.toArray<HTMLElement>('.hero-float-cutout');
        floatEls.forEach((item, idx) => {
          const speed = Number(item.dataset.speed ?? '40');
          tl.to(
            item,
            {
              y: speed,
              rotation: Number(item.dataset.rotate ?? '6') * (idx === 0 ? 2.2 : -1.8),
              scale: idx === 0 ? 1.08 : 0.96,
              ease: 'none',
            },
            0
          );
        });
        if (badgeRef.current) {
          tl.to(badgeRef.current, { rotation: 180, ease: 'none' }, 0);
        }
      }
    }, el);

    return () => ctx.revert();
  }, [tier, inViewRef]);

  // 3-layer mouse-depth parallax via single shared pointer store + gsap.quickTo (zero setState)
  useEffect(() => {
    if (tier !== 'full' || !isInView || quality === 'L0') return;
    const gsap = ensureGsapRegistered();

    const bgX = bgDepthRef.current
      ? gsap.quickTo(bgDepthRef.current, 'x', { duration: 0.35, ease: 'power3.out' })
      : null;
    const bgY = bgDepthRef.current
      ? gsap.quickTo(bgDepthRef.current, 'y', { duration: 0.35, ease: 'power3.out' })
      : null;
    const cutX = cutoutsDepthRef.current
      ? gsap.quickTo(cutoutsDepthRef.current, 'x', { duration: 0.3, ease: 'power3.out' })
      : null;
    const cutY = cutoutsDepthRef.current
      ? gsap.quickTo(cutoutsDepthRef.current, 'y', { duration: 0.3, ease: 'power3.out' })
      : null;
    const txtX = contentDepthRef.current
      ? gsap.quickTo(contentDepthRef.current, 'x', { duration: 0.3, ease: 'power3.out' })
      : null;
    const txtY = contentDepthRef.current
      ? gsap.quickTo(contentDepthRef.current, 'y', { duration: 0.3, ease: 'power3.out' })
      : null;

    const factor = quality === 'L2' ? 0.6 : 1;

    return subscribePointer((pt) => {
      const dx = pt.nx * 26 * factor;
      const dy = pt.ny * 18 * factor;
      bgX?.(-dx * 0.45);
      bgY?.(-dy * 0.45);
      if (quality === 'L3' || quality === 'L2') {
        cutX?.(dx * 0.8);
        cutY?.(dy * 0.8);
      }
      txtX?.(dx * 0.35);
      txtY?.(dy * 0.35);
    });
  }, [tier, isInView, quality]);

  // Pause/play hero video based on visibility
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isInView && !document.hidden) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [isInView]);

  // Hover-only feTurbulence shimmer subscribed to the single shared ticker
  useEffect(() => {
    if (!shimmerActive || tier !== 'full' || quality !== 'L3') return;
    const start = performance.now();
    return subscribeSharedTick((now) => {
      if (turbRef.current) {
        const t = (now - start) * 0.002;
        const fx = (0.012 + Math.sin(t) * 0.004).toFixed(4);
        const fy = (0.018 + Math.cos(t * 1.3) * 0.004).toFixed(4);
        turbRef.current.setAttribute('baseFrequency', `${fx} ${fy}`);
      }
    });
  }, [shimmerActive, tier, quality]);

  if (!RESTAURANT_CONFIG.features.hero) return null;

  const { hero } = RESTAURANT_CONFIG;
  const allowShimmer =
    tier === 'full' &&
    quality === 'L3' &&
    RESTAURANT_CONFIG.features.heatShimmer &&
    RESTAURANT_CONFIG.animationSettings.intensity === 'max';

  const activeAttr = isInView && tier !== 'reduced' ? 'true' : 'false';

  return (
    <section
      ref={inViewRef}
      data-active={activeAttr}
      onMouseEnter={() => allowShimmer && setShimmerActive(true)}
      onMouseLeave={() => setShimmerActive(false)}
      className="relative min-h-[100svh] w-full overflow-hidden flex items-center justify-center bg-black text-white pt-20 pb-16"
    >
      {shimmerActive && allowShimmer && (
        <svg className="absolute h-0 w-0 pointer-events-none" aria-hidden="true">
          <defs>
            <filter id="hero-heat-shimmer">
              <feTurbulence
                ref={turbRef}
                type="fractalNoise"
                baseFrequency="0.012 0.018"
                numOctaves="1"
                result="noise"
              />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Layer 1: Background Media */}
      <m.div
        ref={bgRef}
        initial={
          tier === 'reduced'
            ? { opacity: 1 }
            : { clipPath: 'circle(15% at 50% 50%)', opacity: 0.7 }
        }
        animate={{ clipPath: 'circle(150% at 50% 50%)', opacity: 1 }}
        transition={{ duration: 1.1, ease: MOTION_EASINGS.editorial }}
        className="absolute inset-0 z-0"
        style={{
          filter: shimmerActive && allowShimmer ? 'url(#hero-heat-shimmer)' : undefined,
        }}
      >
        <div ref={bgDepthRef} className="h-full w-full scale-[1.06]">
          {hero.media.type === 'video' ? (
            <video
              ref={videoRef}
              muted
              loop
              playsInline
              preload="none"
              poster={hero.media.poster}
              className="h-full w-full object-cover"
            >
              <source src={hero.media.src} type="video/mp4" />
            </video>
          ) : (
            <SafeImage
              src={hero.media.src}
              alt={hero.media.alt}
              fill
              priority
              sizes="100vw"
              className={`object-cover ${tier === 'full' ? 'animate-hero-slow-zoom css-loop' : ''}`}
            />
          )}
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/85"
        />
      </m.div>

      {/* CSS-var driven mouse-follow spotlight (zero setState) */}
      {tier === 'full' && quality !== 'L0' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(460px circle at var(--mx, 50%) var(--my, 45%), rgb(var(--rgb-accent) / 0.22), transparent 65%)',
          }}
        />
      )}

      {/* Layer 2: Floating Food Cutouts */}
      <div
        ref={cutoutsDepthRef}
        className="pointer-events-none absolute inset-0 z-[2] hidden lg:block max-w-7xl mx-auto"
      >
        {hero.floatingCutouts.map((cutout, idx) => (
          <div
            key={cutout.id}
            data-speed={cutout.speed}
            data-rotate={cutout.rotate}
            className={`hero-float-cutout absolute ${
              idx === 0 ? 'top-28 left-8' : 'bottom-28 right-8'
            }`}
          >
            <m.div
              initial={
                tier === 'reduced'
                  ? { opacity: 1 }
                  : {
                      x: idx === 0 ? 180 : -180,
                      y: idx === 0 ? 120 : -120,
                      scale: 0.45,
                      opacity: 0,
                      rotate: 0,
                    }
              }
              animate={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: cutout.rotate }}
              transition={{
                duration: 0.9,
                delay: 0.22 + idx * 0.1,
                ease: MOTION_EASINGS.editorial,
              }}
              className="perf-card w-44 rounded-card bg-surface/95 p-2 shadow-editorial border border-borderc/60"
            >
              <div className="relative h-32 w-full overflow-hidden rounded-lg">
                <SafeImage
                  src={cutout.src}
                  alt={cutout.alt}
                  fill
                  sizes="180px"
                  decorative
                  className="object-cover"
                />
              </div>
              <p className="mt-1.5 text-center font-script text-lg text-ink">
                {cutout.caption}
              </p>
            </m.div>
          </div>
        ))}
      </div>

      {/* Layer 3: Main Content */}
      <div
        ref={contentDepthRef}
        className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 text-center sm:px-6"
      >
        <div className="mb-5 inline-flex items-center gap-2.5 rounded-pill border border-white/25 bg-black/50 px-4 py-1.5">
          <span className="h-2 w-2 rounded-full bg-accent animate-pulse css-loop" aria-hidden="true" />
          <ScrambleText
            text={hero.eyebrow}
            className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-white/90"
          />
        </div>

        <div ref={headlineWrapRef}>
          <SplitText
            as="h1"
            text={hero.headline}
            mode="chars"
            immediate
            blurFlip
            stagger={0.022}
            className="font-display font-bold tracking-tight text-white leading-[0.95] [font-size:clamp(2.75rem,8vw,6.75rem)]"
          />
        </div>

        <m.p
          initial={tier === 'reduced' ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32 }}
          className="mt-6 max-w-2xl text-base sm:text-lg md:text-xl text-white/85 leading-relaxed"
        >
          {hero.subheadline}
        </m.p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          {RESTAURANT_CONFIG.features.reservation && (
            <MagneticButton
              onClick={() => scrollToTarget('#reserve')}
              className="rounded-button bg-primary px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-editorial hover:brightness-110"
            >
              <Calendar className="h-4 w-4" />
              <span>{RESTAURANT_CONFIG.uiLabels.reserveCta}</span>
            </MagneticButton>
          )}

          {RESTAURANT_CONFIG.features.fullMenu && (
            <MagneticButton
              onClick={() => scrollToTarget('#menu')}
              className="rounded-button border border-white/35 bg-white/10 px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-white hover:bg-white/20"
            >
              <UtensilsCrossed className="h-4 w-4" />
              <span>{RESTAURANT_CONFIG.uiLabels.menuCta}</span>
            </MagneticButton>
          )}
        </div>

        <HeroCountdownCard />
      </div>

      {/* Circular Badge (CSS loop paused off-screen via data-active) */}
      <div
        ref={badgeRef}
        aria-hidden="true"
        className={`hidden md:flex absolute bottom-10 right-10 z-10 h-28 w-28 items-center justify-center ${
          tier !== 'reduced' ? 'animate-spin-slow css-loop' : ''
        }`}
      >
        <svg viewBox="0 0 120 120" className="h-full w-full text-accent">
          <defs>
            <path
              id="hero-badge-circle"
              d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
            />
          </defs>
          <text fill="currentColor" fontSize="9.8" fontWeight="700" letterSpacing="2.4">
            <textPath href="#hero-badge-circle">{hero.badgeText}</textPath>
          </text>
        </svg>
        <span className="absolute h-2.5 w-2.5 rounded-full bg-white" />
      </div>

      <button
        type="button"
        onClick={() => scrollToTarget('#story')}
        aria-label="Scroll to story section"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-white/75 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full p-2"
      >
        <span className="text-[10px] uppercase tracking-[0.24em]">Scroll</span>
        <ArrowDown
          className={`h-4 w-4 ${tier !== 'reduced' ? 'animate-bounce css-loop' : ''}`}
          aria-hidden="true"
        />
      </button>
    </section>
  );
});
