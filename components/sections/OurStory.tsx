'use client';

import React, { useEffect, useRef } from 'react';
import { m } from 'framer-motion';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';
import { ensureGsapRegistered } from '@/lib/gsap';
import { MOTION_EASINGS, prepareSvgPathDraw, setSvgPathDrawProgress } from '@/lib/motion';
import { SafeImage } from '@/components/ui/SafeImage';
import { MarkerHighlight } from '@/components/ui/MarkerHighlight';
import { SplitText } from '@/components/ui/SplitText';
import { OdometerNumber } from '@/components/ui/OdometerNumber';
import { AccentDoodle } from '@/components/doodles/DoodleLibrary';

const AnimatedCounter = React.memo(function AnimatedCounter({
  value,
  suffix,
  decimals = 0,
  label,
}: {
  value: number;
  suffix: string;
  decimals?: number;
  label: string;
}) {
  const tier = useMotionTierContext();
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '60px', once: true });
  const display = inView || tier === 'reduced' ? value : 0;

  const formatted =
    decimals > 0 ? display.toFixed(decimals) : Math.round(display).toString();

  return (
    <div ref={ref} className="perf-card rounded-card border border-borderc bg-surface/85 p-5 text-center">
      <p className="font-display text-3xl sm:text-4xl font-bold text-primary flex items-baseline justify-center">
        <OdometerNumber value={formatted} />
        <span className="text-accent ml-0.5">{suffix}</span>
      </p>
      <p className="mt-1 text-xs uppercase tracking-[0.16em] text-ink-muted font-medium">
        {label}
      </p>
    </div>
  );
});

export const OurStory = React.memo(function OurStory() {
  const tier = useMotionTierContext();
  const sectionRef = useRef<HTMLElement>(null);
  const [photosGridRef, photosInView] = useInView<HTMLDivElement>({ rootMargin: '120px', once: true });
  const sigPathRef = useRef<SVGPathElement>(null);
  const paraRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const photoRectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || tier === 'reduced') return;
    const gsap = ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const photos = gsap.utils.toArray<HTMLElement>('.story-photo-card');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          end: 'bottom 30%',
          scrub: 0.5,
          fastScrollEnd: true,
        },
      });
      tl.to(photos, { rotate: 0, y: -14, stagger: 0.08, ease: 'none' });

      if (paraRef.current && tier === 'full') {
        const words = paraRef.current.querySelectorAll<HTMLElement>('.story-scrub-word');
        if (words.length > 0) {
          const wordTl = gsap.timeline({
            scrollTrigger: {
              trigger: paraRef.current,
              start: 'top 86%',
              end: 'bottom 62%',
              scrub: 0.5,
              fastScrollEnd: true,
            },
          });
          wordTl.fromTo(words, { opacity: 0.25 }, { opacity: 1, stagger: 0.04, ease: 'none' });
        }
      }

      if (sigPathRef.current) {
        const pathEl = sigPathRef.current;
        const len = prepareSvgPathDraw(pathEl);
        gsap.to(
          { p: 0 },
          {
            p: 1,
            duration: 1.5,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: pathEl,
              start: 'top 88%',
              once: true,
            },
            onUpdate() {
              const target = this.targets()[0] as { p: number };
              setSvgPathDrawProgress(pathEl, len, target.p);
            },
          }
        );
      }
    }, el);

    return () => {
      ctx.revert();
    };
  }, [tier]);

  if (!RESTAURANT_CONFIG.features.story) return null;

  const { story, features } = RESTAURANT_CONFIG;
  const allowMagnifier = tier === 'full' && features.storyMagnifier;

  const renderDefinitionWithHighlights = () => {
    const [phraseA, phraseB] = story.highlightedPhrases;
    const partsA = story.definitionText.split(phraseA);
    if (partsA.length < 2) return story.definitionText;
    const afterA = partsA[1].split(phraseB);
    if (afterA.length < 2) {
      return (
        <>
          {partsA[0]}
          <MarkerHighlight>{phraseA}</MarkerHighlight>
          {partsA[1]}
        </>
      );
    }
    return (
      <>
        {partsA[0]}
        <MarkerHighlight delay={0.1}>{phraseA}</MarkerHighlight>
        {afterA[0]}
        <MarkerHighlight delay={0.35}>{phraseB}</MarkerHighlight>
        {afterA[1]}
      </>
    );
  };

  return (
    <section
      id="story"
      ref={sectionRef}
      className="perf-section relative py-20 sm:py-28 bg-bg text-ink overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-primary mb-4">
              <AccentDoodle variant="swirl" className="w-6 h-6" />
              <span className="text-xs font-bold uppercase tracking-[0.22em]">
                {story.sectionLabel}
              </span>
            </div>

            <div className="rounded-card border border-borderc bg-surface p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-baseline gap-3 border-b border-borderc pb-4">
                <SplitText
                  as="h2"
                  text={story.definitionPrefix}
                  mode="chars"
                  blurFlip
                  className="font-display text-3xl sm:text-5xl font-bold text-primary"
                />
                <span className="font-mono text-sm text-ink-muted">
                  {RESTAURANT_CONFIG.pronunciation}
                </span>
                <span className="rounded-pill bg-primary/10 px-2.5 py-0.5 text-xs italic font-medium text-primary">
                  {RESTAURANT_CONFIG.partOfSpeech}
                </span>
              </div>

              <p className="mt-5 font-display text-xl sm:text-2xl leading-relaxed text-ink">
                {renderDefinitionWithHighlights()}
              </p>
            </div>

            <div ref={paraRef} className="mt-7 space-y-4 text-base sm:text-lg leading-relaxed text-ink">
              {story.paragraphs.map((para, pIdx) => (
                <p key={pIdx}>
                  {para.split(' ').map((word, wIdx) => (
                    <span
                      key={`${pIdx}-${wIdx}`}
                      className={tier === 'full' ? 'story-scrub-word inline' : 'inline'}
                    >
                      {word}{' '}
                    </span>
                  ))}
                </p>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-5 border-t border-borderc pt-6">
              <svg
                viewBox="0 0 240 68"
                fill="none"
                className="w-44 h-14 text-primary shrink-0"
                aria-hidden="true"
              >
                <path
                  ref={sigPathRef}
                  d="M12 48 C 20 14, 34 12, 30 46 C 28 56, 44 38, 56 32 C 66 26, 62 50, 76 44 C 90 38, 96 20, 108 38 C 114 48, 128 24, 142 36 C 154 46, 174 16, 184 40 C 194 52, 212 30, 228 34"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div>
                <p className="font-script text-2xl font-bold text-ink leading-none">
                  {story.signatureName}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-ink-muted">
                  {story.signatureTitle}
                </p>
              </div>
            </div>
          </div>

          <div
            ref={photosGridRef}
            className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center"
          >
            {story.photos.map((photo, idx) => {
              const isMagnifiable = idx === 0 && allowMagnifier;
              return (
                <figure
                  key={photo.id}
                  style={{ transform: `rotate(${photo.rotate}deg)` }}
                  className={`story-photo-card perf-card group rounded-card border border-borderc bg-surface p-3 shadow-editorial ${
                    idx === 2 ? 'sm:col-span-2 sm:max-w-sm sm:mx-auto w-full' : ''
                  }`}
                >
                  <div
                    onPointerEnter={(e) => {
                      if (!isMagnifiable) return;
                      photoRectRef.current = e.currentTarget.getBoundingClientRect();
                      if (lensRef.current) lensRef.current.style.opacity = '1';
                    }}
                    onPointerMove={(e) => {
                      if (!isMagnifiable || !lensRef.current) return;
                      const rect =
                        photoRectRef.current ?? e.currentTarget.getBoundingClientRect();
                      const px = ((e.clientX - rect.left) / (rect.width || 1)) * 100;
                      const py = ((e.clientY - rect.top) / (rect.height || 1)) * 100;
                      lensRef.current.style.left = `${px.toFixed(1)}%`;
                      lensRef.current.style.top = `${py.toFixed(1)}%`;
                      lensRef.current.style.backgroundPosition = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
                    }}
                    onPointerLeave={() => {
                      photoRectRef.current = null;
                      if (lensRef.current) lensRef.current.style.opacity = '0';
                    }}
                    className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-bg"
                  >
                    <SafeImage
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 768px) 92vw, 320px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {tier !== 'reduced' && (
                      <m.div
                        aria-hidden="true"
                        initial={{ scaleX: 1 }}
                        animate={photosInView ? { scaleX: 0 } : { scaleX: 1 }}
                        transition={{
                          duration: 0.75,
                          delay: idx * 0.14,
                          ease: MOTION_EASINGS.editorial,
                        }}
                        className="pointer-events-none absolute inset-0 origin-right bg-surface z-10"
                      />
                    )}

                    {isMagnifiable && (
                      <div
                        ref={lensRef}
                        aria-hidden="true"
                        style={{
                          opacity: 0,
                          backgroundImage: `url(${photo.src})`,
                          backgroundSize: '230%',
                        }}
                        className="pointer-events-none absolute z-20 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent shadow-editorial bg-no-repeat transition-opacity duration-150"
                      />
                    )}
                  </div>
                  <figcaption className="mt-2.5 flex items-center justify-between px-1">
                    <span className="font-script text-xl text-ink">{photo.caption}</span>
                    <span className="text-xs font-mono text-ink-muted">0{idx + 1}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {story.counters.map((c) => (
            <AnimatedCounter
              key={c.id}
              value={c.value}
              suffix={c.suffix}
              decimals={c.decimals}
              label={c.label}
            />
          ))}
        </div>
      </div>
    </section>
  );
});
