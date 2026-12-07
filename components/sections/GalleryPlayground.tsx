'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, m } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { useInView } from '@/hooks/useInView';
import { ensureGsapRegistered } from '@/lib/gsap';
import { SafeImage } from '@/components/ui/SafeImage';
import { SplitText } from '@/components/ui/SplitText';
import { ShineSweep } from '@/components/ui/ShineSweep';
import { MOTION_EASINGS } from '@/lib/motion';

const DynamicFoodPlayground = dynamic(
  () => import('./FoodPlayground').then((mod) => mod.FoodPlayground),
  { ssr: false }
);

export const GalleryPlayground = React.memo(function GalleryPlayground() {
  const tier = useMotionTierContext();
  const { lockScroll, unlockScroll } = useSmoothScroll();
  const { gallery, features } = RESTAURANT_CONFIG;
  const [sectionRef, sectionInView] = useInView<HTMLElement>({ rootMargin: '260px', once: false });

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    if (lightboxIdx !== null) {
      lockScroll('lightbox');
    } else {
      unlockScroll('lightbox');
    }
    return () => unlockScroll('lightbox');
  }, [lightboxIdx, lockScroll, unlockScroll]);

  useEffect(() => {
    if (lightboxIdx === null) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % gallery.items.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + gallery.items.length) % gallery.items.length
        );
      } else if (e.key === 'Tab' && lightboxRef.current) {
        const focusables = lightboxRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    const firstBtn = lightboxRef.current?.querySelector<HTMLButtonElement>('button');
    firstBtn?.focus();

    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIdx, gallery.items.length]);

  if (!features.gallery || gallery.items.length === 0) return null;

  const activePhoto = lightboxIdx !== null ? gallery.items[lightboxIdx] : null;

  // Dock-style neighbor magnification + pointer distort via GSAP (zero React setState on hover/move)
  const handleItemEnter = (idx: number, el: HTMLButtonElement) => {
    if (tier !== 'full') return;
    rectRef.current = el.getBoundingClientRect();
    const gsap = ensureGsapRegistered();
    itemRefs.current.forEach((node, i) => {
      if (!node) return;
      const scale = i === idx ? 1.035 : Math.abs(i - idx) === 1 ? 1.015 : 0.985;
      gsap.to(node, { scale, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    });
  };

  const handleItemMove = (e: React.PointerEvent<HTMLButtonElement>, el: HTMLButtonElement) => {
    if (tier !== 'full') return;
    const rect = rectRef.current ?? el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / (rect.width || 1) - 0.5;
    const ny = (e.clientY - rect.top) / (rect.height || 1) - 0.5;
    el.style.transform = `scale(1.035) skew(${(nx * 2.8).toFixed(2)}deg, ${(ny * 1.8).toFixed(2)}deg)`;
  };

  const handleGridLeave = () => {
    rectRef.current = null;
    if (tier !== 'full') return;
    const gsap = ensureGsapRegistered();
    itemRefs.current.forEach((node) => {
      if (!node) return;
      gsap.to(node, { scale: 1, skewX: 0, skewY: 0, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
    });
  };

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="perf-section relative py-20 sm:py-28 bg-surface text-ink overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
            {gallery.eyebrow}
          </span>
          <SplitText
            as="h2"
            text={gallery.title}
            mode="words"
            blurFlip
            className="mt-2 font-display text-4xl sm:text-5xl font-bold"
          />
          <p className="mt-3 text-base text-ink-muted">{gallery.subtitle}</p>
        </div>

        <div
          onMouseLeave={handleGridLeave}
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {gallery.items.map((item, idx) => (
            <m.button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              data-cursor="view"
              onClick={() => setLightboxIdx(idx)}
              onMouseEnter={(e) => handleItemEnter(idx, e.currentTarget)}
              onPointerMove={(e) => handleItemMove(e, e.currentTarget)}
              initial={tier === 'reduced' ? { opacity: 1 } : { opacity: 0.2, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.45,
                delay: (idx % 3) * 0.05,
                ease: MOTION_EASINGS.editorial,
              }}
              className={`perf-card group relative overflow-hidden rounded-card border border-borderc bg-bg text-left shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                item.aspect === 'tall'
                  ? 'aspect-[4/5]'
                  : item.aspect === 'wide'
                  ? 'aspect-[16/10] sm:col-span-2 lg:col-span-1 lg:aspect-[4/4]'
                  : 'aspect-square'
              }`}
            >
              <SafeImage
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 32vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <ShineSweep onHoverOnly />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"
              />
              <span className="absolute bottom-4 left-4 right-4 font-display text-lg font-semibold text-white">
                {item.caption}
              </span>
            </m.button>
          ))}
        </div>

        {features.playground && sectionInView && <DynamicFoodPlayground />}
      </div>

      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <m.div
            ref={lightboxRef}
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close gallery lightbox"
              className="absolute top-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(
                  (lightboxIdx - 1 + gallery.items.length) % gallery.items.length
                );
              }}
              aria-label="Previous photo"
              className="absolute left-3 sm:left-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <m.div
              key={activePhoto.id}
              initial={tier === 'reduced' ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card bg-black">
                <SafeImage
                  src={activePhoto.image}
                  alt={activePhoto.alt}
                  fill
                  sizes="(max-width: 1024px) 95vw, 900px"
                  className="object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-white/90 text-sm px-1">
                <span>{activePhoto.caption}</span>
                <span className="font-mono text-xs text-white/60">
                  {lightboxIdx + 1} / {gallery.items.length}
                </span>
              </div>
            </m.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % gallery.items.length);
              }}
              aria-label="Next photo"
              className="absolute right-3 sm:right-6 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
});
