'use client';

import React, { useRef, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowUp, Check, Instagram, Mail, Share2 } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { useQuality } from '@/hooks/useQuality';
import { SectionDivider } from '@/components/doodles/SectionDivider';
import { AccentDoodle } from '@/components/doodles/DoodleLibrary';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { MOTION_EASINGS } from '@/lib/motion';

export const Footer = React.memo(function Footer() {
  const tier = useMotionTierContext();
  const quality = useQuality();
  const { scrollToTarget } = useSmoothScroll();
  const { footer, contact, name, features } = RESTAURANT_CONFIG;

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [easterEgg, setEasterEgg] = useState(false);

  const spotRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);

  if (!features.footer) return null;

  const letters = Array.from(footer.giantWordmark);
  const useCurtain = tier === 'full' && features.curtainFooter && (quality === 'L3' || quality === 'L2');
  const allowSpotlight = tier === 'full' && features.spotlightReveal && quality !== 'L0';

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  const handleWordHover = (hoveredIdx: number) => {
    if (tier !== 'full') return;
    charRefs.current.forEach((el, idx) => {
      if (!el) return;
      const proximity = Math.max(0, 1 - Math.abs(hoveredIdx - idx) * 0.35);
      el.style.transform = `translate3d(0, ${(-proximity * 16).toFixed(1)}px, 0) scale(${(
        1 +
        proximity * 0.1
      ).toFixed(3)})`;
    });
  };

  const handleWordLeave = () => {
    if (tier !== 'full') return;
    charRefs.current.forEach((el) => {
      if (el) el.style.transform = 'translate3d(0, 0, 0) scale(1)';
    });
  };

  return (
    <div className={useCurtain ? 'relative [clip-path:inset(0)]' : 'relative'}>
      <footer
        onPointerEnter={(e) => {
          if (allowSpotlight) rectRef.current = e.currentTarget.getBoundingClientRect();
        }}
        onPointerMove={(e) => {
          if (!allowSpotlight || !spotRef.current) return;
          const rect = rectRef.current ?? e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - rect.left) / (rect.width || 1)) * 100;
          const py = ((e.clientY - rect.top) / (rect.height || 1)) * 100;
          spotRef.current.style.background = `radial-gradient(380px circle at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgb(var(--rgb-accent) / 0.14), transparent 65%)`;
        }}
        onPointerLeave={() => {
          rectRef.current = null;
        }}
        className={`perf-section relative bg-ink text-bg overflow-hidden ${
          useCurtain ? 'md:sticky md:bottom-0' : ''
        }`}
      >
        {allowSpotlight && (
          <div
            ref={spotRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0"
          />
        )}

        <SectionDivider fillClass="text-ink" bgClass="bg-surface" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-24 md:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border-b border-bg/15 pb-12">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-bg">
                {footer.newsletterTitle}
              </h2>
              <p className="text-sm text-bg/75 max-w-md">{footer.newsletterSubtitle}</p>

              {subscribed ? (
                <m.div
                  initial={tier === 'reduced' ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 rounded-pill bg-secondary px-5 py-3 text-sm font-semibold text-white"
                >
                  <Check className="h-4 w-4" />
                  <span>{footer.newsletterSuccess}</span>
                </m.div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={footer.newsletterPlaceholder}
                    aria-label="Email address for newsletter"
                    className="flex-1 rounded-button border border-bg/25 bg-bg/10 px-4 py-3 text-sm text-bg placeholder:text-bg/50 focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <MagneticButton
                    type="submit"
                    className="rounded-button bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-ink"
                  >
                    Join Table
                  </MagneticButton>
                </form>
              )}
            </div>

            <div className="lg:col-span-6 flex flex-col sm:flex-row lg:justify-end items-start sm:items-center gap-6">
              <div className="flex items-center gap-3">
                <MagneticButton
                  href={contact.instagram}
                  ariaLabel="Instagram"
                  enableTextRoll={false}
                  className="h-11 w-11 rounded-full border border-bg/25 bg-bg/10 text-bg hover:bg-accent hover:text-ink"
                >
                  <Instagram className="h-4 w-4" />
                </MagneticButton>
                <MagneticButton
                  href={contact.facebook}
                  ariaLabel="Facebook"
                  enableTextRoll={false}
                  className="h-11 w-11 rounded-full border border-bg/25 bg-bg/10 text-bg hover:bg-accent hover:text-ink"
                >
                  <Share2 className="h-4 w-4" />
                </MagneticButton>
                <MagneticButton
                  href={`mailto:${contact.email}`}
                  ariaLabel="Email restaurant"
                  enableTextRoll={false}
                  className="h-11 w-11 rounded-full border border-bg/25 bg-bg/10 text-bg hover:bg-accent hover:text-ink"
                >
                  <Mail className="h-4 w-4" />
                </MagneticButton>
              </div>

              <button
                type="button"
                onClick={() => scrollToTarget(0)}
                className="inline-flex items-center gap-2 rounded-pill border border-bg/25 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-bg hover:bg-bg/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>{RESTAURANT_CONFIG.uiLabels.backToTop}</span>
              </button>
            </div>
          </div>

          <div
            aria-label={name}
            onMouseLeave={handleWordLeave}
            className="my-10 overflow-hidden flex flex-wrap justify-center select-none"
          >
            {letters.map((char, idx) => (
              <m.span
                key={`${char}-${idx}`}
                initial={tier === 'reduced' ? { y: 0 } : { y: '100%' }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.45,
                  delay: tier === 'reduced' ? 0 : idx * 0.025,
                  ease: MOTION_EASINGS.editorial,
                }}
                className="inline-block"
              >
                <span
                  ref={(el) => {
                    charRefs.current[idx] = el;
                  }}
                  onMouseEnter={() => handleWordHover(idx)}
                  className="inline-block font-display font-bold tracking-tight leading-none text-bg transition-transform duration-200 ease-out [font-size:clamp(2.2rem,9.5vw,8.5rem)]"
                >
                  {char === ' ' ? '\u00A0' : char}
                </span>
              </m.span>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-bg/65">
            <p>
              © 2026 {name}. {footer.copyright}
            </p>

            <div className="relative flex items-center gap-2">
              <ConfettiBurst active={easterEgg} onComplete={() => setEasterEgg(false)} />
              <button
                type="button"
                onClick={() => setEasterEgg(true)}
                aria-label="Secret kitchen confetti surprise"
                className="inline-flex items-center gap-1.5 rounded-pill border border-bg/15 px-3 py-1 text-bg/75 hover:text-accent hover:border-accent/50 transition-colors"
              >
                <AccentDoodle variant="pasta" className="w-5 h-5" />
                <span className="font-script text-base">{footer.easterEggHint}</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
});
