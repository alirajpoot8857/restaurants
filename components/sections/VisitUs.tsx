'use client';

import React, { useEffect, useRef } from 'react';
import { m } from 'framer-motion';
import { Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useOpenStatus } from '@/hooks/useOpenStatus';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useInView } from '@/hooks/useInView';
import { ensureGsapRegistered } from '@/lib/gsap';
import { prepareSvgPathDraw, setSvgPathDrawProgress, MOTION_EASINGS } from '@/lib/motion';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { SplitText } from '@/components/ui/SplitText';
import { SplitFlapText } from '@/components/ui/SplitFlapText';

/**
 * Isolated 1s-tick component so VisitUs map & hours never re-render every second.
 */
const LiveStatusPanel = React.memo(function LiveStatusPanel() {
  const openStatus = useOpenStatus();
  const { hours, location } = RESTAURANT_CONFIG;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-borderc bg-bg p-5">
        <div className="flex items-center gap-3">
          <span
            className={`h-3 w-3 rounded-full ${
              openStatus.state === 'open'
                ? 'bg-secondary'
                : openStatus.state === 'closes-soon'
                ? 'bg-accent'
                : 'bg-primary'
            }`}
          />
          <div>
            <p className="font-display text-lg font-bold text-ink">
              <SplitFlapText
                text={openStatus.mounted ? openStatus.headline : 'Checking hours...'}
              />
            </p>
            <p className="text-xs text-ink-muted">
              {openStatus.mounted ? openStatus.detail : location.timezone}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-primary tabular-nums">
          <Clock className="h-4 w-4 mr-1" />
          <SplitFlapText
            text={`${openStatus.countdown.hours}:${openStatus.countdown.minutes}:${openStatus.countdown.seconds}`}
          />
        </div>
      </div>

      <div className="rounded-card border border-borderc bg-bg p-5 divide-y divide-borderc/60">
        {hours.map((entry) => {
          const isToday = openStatus.mounted && openStatus.todayIndex === entry.dayIndex;
          return (
            <div
              key={entry.day}
              className={`relative flex items-center justify-between py-2.5 px-2.5 rounded-lg text-sm ${
                isToday ? 'font-bold text-primary bg-primary/10' : 'text-ink'
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{entry.day}</span>
                {isToday && (
                  <span className="rounded-pill bg-primary/15 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
                    Today
                  </span>
                )}
              </div>
              <span className="font-mono text-xs sm:text-sm">
                {entry.closed ? (
                  'Closed'
                ) : (
                  <SplitFlapText text={`${entry.open} – ${entry.close}`} />
                )}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
});

export const VisitUs = React.memo(function VisitUs() {
  const tier = useMotionTierContext();
  const [sectionRef, sectionInView] = useInView<HTMLElement>({ rootMargin: '180px', once: false });
  const { visitUs, location, contact, name, faq } = RESTAURANT_CONFIG;
  const routePathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (tier === 'reduced' || !routePathRef.current) return;
    const gsap = ensureGsapRegistered();
    const pathEl = routePathRef.current;
    const len = prepareSvgPathDraw(pathEl);

    const ctx = gsap.context(() => {
      gsap.to(
        { p: 0 },
        {
          p: 1,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: pathEl,
            start: 'top 84%',
            once: true,
          },
          onUpdate() {
            const target = this.targets()[0] as { p: number };
            setSvgPathDrawProgress(pathEl, len, target.p);
          },
        }
      );
    });

    return () => ctx.revert();
  }, [tier]);

  if (!RESTAURANT_CONFIG.features.visitUs) return null;

  const whatsappUrl = `https://wa.me/${contact.whatsapp.replace(/[^\d]/g, '')}`;

  return (
    <section
      id="visit"
      ref={sectionRef}
      data-active={sectionInView && tier !== 'reduced' ? 'true' : 'false'}
      className="perf-section relative py-20 sm:py-28 bg-surface text-ink overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
                {visitUs.eyebrow}
              </span>
              <SplitText
                as="h2"
                text={visitUs.title}
                mode="words"
                blurFlip
                className="mt-2 font-display text-4xl sm:text-5xl font-bold"
              />
              <p className="mt-2 text-base text-ink-muted">{visitUs.subtitle}</p>
            </div>

            <LiveStatusPanel />

            <div className="flex flex-wrap gap-3">
              <MagneticButton
                href={`tel:${contact.phone}`}
                className="rounded-button bg-primary px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <Phone className="h-4 w-4" />
                <span>Call Kitchen</span>
              </MagneticButton>
              <MagneticButton
                href={location.googleMapsUrl}
                className="rounded-button border border-borderc bg-bg px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink hover:border-primary"
              >
                <Navigation className="h-4 w-4" />
                <span>Directions</span>
              </MagneticButton>
              <MagneticButton
                href={whatsappUrl}
                className="rounded-button bg-secondary px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </MagneticButton>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card border border-borderc bg-bg shadow-editorial">
              <svg
                viewBox="0 0 600 450"
                className="h-full w-full text-borderc"
                aria-hidden="true"
              >
                <rect width="600" height="450" fill="var(--color-surface)" />
                <path
                  d="M0,330 Q180,290 360,340 T600,310 L600,450 L0,450 Z"
                  fill="var(--color-primary)"
                  fillOpacity="0.1"
                />
                <g stroke="currentColor" strokeWidth="2" strokeOpacity="0.55">
                  <line x1="0" y1="110" x2="600" y2="140" />
                  <line x1="0" y1="220" x2="600" y2="200" />
                  <line x1="140" y1="0" x2="170" y2="450" />
                  <line x1="310" y1="0" x2="290" y2="450" />
                  <line x1="460" y1="0" x2="490" y2="450" />
                </g>

                <path
                  ref={routePathRef}
                  d="M25 315 Q150 280 165 215 T300 198"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />

                <g fill="var(--color-text-muted)" fontSize="11" fontFamily="monospace" opacity="0.7">
                  <text x="40" y="100">CENTRAL PLAZA</text>
                  <text x="330" y="190">LIMMATQUAI</text>
                  <text x="70" y="385">RIVER WALK</text>
                </g>
              </svg>

              <m.div
                initial={
                  tier === 'reduced'
                    ? false
                    : { y: -70, opacity: 0, scaleY: 1.25, scaleX: 0.85 }
                }
                whileInView={{ y: 0, opacity: 1, scaleY: 1, scaleX: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.78, ease: MOTION_EASINGS.editorial }}
                className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              >
                <div className="mb-2 rounded-pill bg-ink px-3.5 py-1.5 text-xs font-bold text-bg shadow-lg whitespace-nowrap">
                  {name} · {location.city}
                </div>
                <div className="relative flex h-12 w-12 items-center justify-center">
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-full bg-primary/35 ${
                      tier !== 'reduced' ? 'animate-ping css-loop' : ''
                    }`}
                  />
                  <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-editorial">
                    <MapPin className="h-5 w-5" />
                  </span>
                </div>
              </m.div>

              <div className="absolute bottom-3 inset-x-3 rounded-xl bg-bg/95 border border-borderc p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-ink">{location.address}</p>
                  <p className="text-xs text-ink-muted">{location.neighborhoodNote}</p>
                </div>
                <a
                  href={location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-primary underline"
                >
                  Open Map
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {faq.amenities.map((am, idx) => (
                <m.span
                  key={am.id}
                  initial={tier === 'reduced' ? false : { opacity: 0, scale: 0.85 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ delay: idx * 0.04, duration: 0.28 }}
                  className="rounded-pill border border-borderc bg-bg px-3.5 py-1.5 text-xs font-medium text-ink"
                >
                  {am.label} · <span className="text-ink-muted">{am.detail}</span>
                </m.span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
