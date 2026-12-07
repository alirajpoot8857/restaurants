'use client';

import React, { useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { CraftStep, RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';
import { ensureGsapRegistered } from '@/lib/gsap';
import { IngredientSvg } from '@/components/doodles/DoodleLibrary';
import { SplitText } from '@/components/ui/SplitText';
import { SplitFlapText } from '@/components/ui/SplitFlapText';

const COLOR_VAR_MAP: Record<CraftStep['colorToken'], string> = {
  primary: 'var(--color-primary)',
  secondary: 'var(--color-secondary)',
  accent: 'var(--color-accent)',
  surface: 'var(--color-surface)',
  bg: 'var(--color-bg)',
};

export const CraftSequence = React.memo(function CraftSequence() {
  const tier = useMotionTierContext();
  const [containerRef, sectionInView] = useInView<HTMLElement>({ rootMargin: '250px', once: false });
  const pinRef = useRef<HTMLDivElement>(null);
  const lastStepRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);

  const steps = RESTAURANT_CONFIG.craftSteps.steps;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !pinRef.current || tier === 'reduced' || steps.length === 0) {
      return;
    }

    const gsap = ensureGsapRegistered();
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(min-width: 768px)', () => {
        const layers = gsap.utils.toArray<HTMLElement>('.craft-layer');
        gsap.set(layers, { y: -150, opacity: 0, scaleY: 1.25, scaleX: 0.72 });
        if (layers[0]) {
          gsap.set(layers[0], { y: 0, opacity: 1, scaleY: 1, scaleX: 1 });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinRef.current,
            start: 'top top',
            end: () => `+=${steps.length * 420}`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(
                steps.length - 1,
                Math.floor(self.progress * steps.length)
              );
              if (idx !== lastStepRef.current) {
                lastStepRef.current = idx;
                setActiveStep(idx);
              }
            },
          },
        });

        layers.forEach((layer, idx) => {
          if (idx === 0) return;
          tl.to(
            layer,
            {
              y: 8,
              opacity: 1,
              scaleY: 0.86,
              scaleX: 1.12,
              duration: 0.65,
              ease: 'power2.in',
            },
            idx - 0.55
          ).to(
            layer,
            {
              y: 0,
              scaleY: 1,
              scaleX: 1,
              duration: 0.45,
              ease: 'back.out(1.7)',
            },
            idx + 0.1
          );
        });

        tl.to(
          '.craft-sparkle-ring',
          {
            scale: 1.16,
            opacity: 1,
            duration: 0.6,
          },
          steps.length - 0.6
        );
      });
    }, el);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [tier, steps.length, containerRef]);

  if (!RESTAURANT_CONFIG.features.craftSteps || steps.length === 0) return null;

  const { craftSteps } = RESTAURANT_CONFIG;
  const current = steps[activeStep] ?? steps[0];
  const ringCircumference = 2 * Math.PI * 204;
  const stepRatio = (activeStep + 1) / steps.length;

  return (
    <section
      id="craft"
      ref={containerRef}
      data-active={sectionInView && tier !== 'reduced' ? 'true' : 'false'}
      className="perf-section relative bg-surface text-ink overflow-x-clip"
    >
      <div ref={pinRef} className="hidden md:flex min-h-[100svh] items-center py-16">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-12 items-center gap-12 px-6 lg:px-8">
          <div className="col-span-6 space-y-6">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-primary">
              {craftSteps.eyebrow}
            </span>
            <SplitText
              as="h2"
              text={craftSteps.title}
              mode="words"
              blurFlip
              className="font-display text-4xl lg:text-5xl font-bold leading-tight"
            />
            <p className="text-ink-muted text-lg">{craftSteps.subtitle}</p>

            <div className="flex items-center gap-2 pt-2">
              {steps.map((s, idx) => (
                <div
                  key={s.step}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx <= activeStep ? 'w-10 bg-primary' : 'w-3 bg-borderc'
                  }`}
                />
              ))}
            </div>

            <div className="rounded-card border border-borderc bg-bg p-7 shadow-editorial">
              <div className="flex items-center justify-between text-xs uppercase tracking-widest text-ink-muted">
                <span>
                  Step 0{current.step} / 0{steps.length}
                </span>
                <span className="font-semibold text-primary">{craftSteps.dishName}</span>
              </div>
              <h3 className="mt-3 font-display text-2xl lg:text-3xl font-bold text-ink">
                <SplitFlapText text={current.title} />
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-ink-muted">
                {current.description}
              </p>
            </div>
          </div>

          <div className="col-span-6 flex items-center justify-center">
            <div className="relative flex h-[430px] w-[430px] items-center justify-center rounded-full bg-bg/90 shadow-editorial">
              <svg
                viewBox="0 0 430 430"
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90 text-primary"
                aria-hidden="true"
              >
                <circle
                  cx="215"
                  cy="215"
                  r="204"
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="2"
                  strokeDasharray="6 8"
                />
                <circle
                  cx="215"
                  cy="215"
                  r="204"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringCircumference * (1 - stepRatio)}
                  style={{ transition: 'stroke-dashoffset 0.35s ease-out' }}
                />
              </svg>

              <div
                aria-hidden="true"
                className="craft-sparkle-ring pointer-events-none absolute -inset-4 rounded-full border-2 border-accent/60 opacity-0 flex items-start justify-end p-4"
              >
                <Sparkles className="h-8 w-8 text-accent" />
              </div>

              {activeStep === steps.length - 1 && tier !== 'reduced' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-10 flex gap-5 text-accent/65"
                >
                  {[0, 1, 2].map((i) => (
                    <m.span
                      key={i}
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: -24, opacity: [0, 0.8, 0] }}
                      transition={{
                        duration: 1.8,
                        delay: i * 0.35,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                      className="block h-10 w-1 rounded-full bg-current"
                    />
                  ))}
                </div>
              )}

              <div
                aria-hidden="true"
                className="absolute bottom-14 h-8 w-64 rounded-full bg-ink/15"
              />

              <div className="relative flex flex-col items-center justify-center">
                {steps.map((step, idx) => (
                  <div
                    key={step.step}
                    className="craft-layer -my-4 flex items-center justify-center"
                    style={{
                      color: COLOR_VAR_MAP[step.colorToken],
                      zIndex: idx + 1,
                    }}
                  >
                    <IngredientSvg
                      ingredientKey={step.ingredientKey}
                      className="w-28 h-28 drop-shadow-md"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Non-Pinned Stacked Reveals (< 768px) */}
      <div className="md:hidden py-16 px-4 sm:px-6 space-y-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
            {craftSteps.eyebrow}
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold">{craftSteps.title}</h2>
          <p className="mt-2 text-sm text-ink-muted">{craftSteps.subtitle}</p>
        </div>

        <div className="space-y-4">
          {steps.map((step) => (
            <div
              key={step.step}
              className="flex items-center gap-4 rounded-card border border-borderc bg-bg p-5 shadow-sm"
            >
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-surface border border-borderc"
                style={{ color: COLOR_VAR_MAP[step.colorToken] }}
              >
                <IngredientSvg ingredientKey={step.ingredientKey} className="w-11 h-11" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
                  Step 0{step.step}
                </span>
                <h3 className="font-display text-xl font-bold text-ink">{step.title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
