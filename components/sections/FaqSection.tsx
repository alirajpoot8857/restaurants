'use client';

import React, { useState } from 'react';
import { m } from 'framer-motion';
import {
  Accessibility,
  Baby,
  Car,
  ShieldCheck,
  ShoppingBag,
  Sun,
  Wifi,
  Wine,
} from 'lucide-react';
import { AmenityItem, RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { SplitText } from '@/components/ui/SplitText';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';

function AmenityIcon({ iconKey }: { iconKey: AmenityItem['iconKey'] }) {
  switch (iconKey) {
    case 'parking':
      return <Car className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />;
    case 'delivery':
      return <ShoppingBag className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-1" />;
    case 'halal':
      return <ShieldCheck className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />;
    case 'kids':
      return <Baby className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6" />;
    case 'wifi':
      return <Wifi className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />;
    case 'terrace':
      return <Sun className="h-5 w-5 transition-transform duration-500 group-hover:rotate-45" />;
    case 'wine':
      return <Wine className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12" />;
    case 'accessible':
      return <Accessibility className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />;
  }
}

export const FaqSection = React.memo(function FaqSection() {
  const tier = useMotionTierContext();
  const { faq } = RESTAURANT_CONFIG;
  const [openId, setOpenId] = useState<string | null>(faq.items[0]?.id ?? null);

  if (!RESTAURANT_CONFIG.features.faq || faq.items.length === 0) return null;

  return (
    <section id="faq" className="perf-section relative py-20 sm:py-28 bg-bg text-ink overflow-hidden">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
            {faq.eyebrow}
          </span>
          <SplitText
            as="h2"
            text={faq.title}
            mode="words"
            blurFlip
            className="mt-2 font-display text-4xl sm:text-5xl font-bold"
          />
          <p className="mt-3 text-base text-ink-muted">{faq.subtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {faq.amenities.map((am) => (
            <div
              key={am.id}
              className="perf-card group rounded-card border border-borderc bg-surface p-4 text-center hover:border-primary/60 transition-colors"
            >
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <AmenityIcon iconKey={am.iconKey} />
              </div>
              <p className="mt-2.5 text-sm font-bold text-ink">{am.label}</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">{am.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 space-y-3">
          {faq.items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-card border border-borderc bg-surface overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-display text-lg sm:text-xl font-bold text-ink hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span>{item.question}</span>
                  <span className="relative flex h-5 w-5 shrink-0 items-center justify-center text-primary" aria-hidden="true">
                    <span className="block h-0.5 w-4 rounded-full bg-current" />
                    <m.span
                      animate={{ rotate: isOpen ? 90 : 0, opacity: isOpen ? 0 : 1 }}
                      transition={{ duration: 0.25 }}
                      className="absolute block h-4 w-0.5 rounded-full bg-current"
                    />
                  </span>
                </button>
                <div
                  className="grid transition-[grid-template-rows] duration-300 ease-out"
                  style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                >
                  <div className="overflow-hidden">
                    <m.p
                      animate={
                        tier === 'reduced'
                          ? { opacity: 1 }
                          : { opacity: isOpen ? 1 : 0, y: isOpen ? 0 : -6 }
                      }
                      transition={{ duration: 0.28 }}
                      className="px-6 pb-5 text-sm sm:text-base leading-relaxed text-ink-muted border-t border-borderc/50 pt-3"
                    >
                      {item.answer}
                    </m.p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
