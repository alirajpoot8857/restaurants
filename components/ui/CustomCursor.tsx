'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useHydrated } from '@/hooks/useHydrated';
import { ensureGsapRegistered } from '@/lib/gsap';
import { subscribePointer } from '@/lib/perf/runtimeStore';

type CursorVariant = 'default' | 'link' | 'view' | 'drag' | 'play';

export function CustomCursor() {
  const tier = useMotionTierContext();
  const hydrated = useHydrated();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  const enabled = hydrated && tier === 'full' && RESTAURANT_CONFIG.features.customCursor;

  useEffect(() => {
    if (!enabled) return;
    const gsap = ensureGsapRegistered();

    let ringX: ((v: number) => void) | null = null;
    let ringY: ((v: number) => void) | null = null;
    let dotX: ((v: number) => void) | null = null;
    let dotY: ((v: number) => void) | null = null;
    let activeVariant: CursorVariant = 'default';
    let shown = false;

    const applyVariantStyle = (next: CursorVariant) => {
      if (!ringRef.current || !dotRef.current || !labelRef.current) return;
      const isPill = next === 'view' || next === 'drag' || next === 'play';
      const size = isPill ? 76 : next === 'link' ? 48 : 34;

      gsap.to(ringRef.current, {
        width: size,
        height: size,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto',
      });

      if (isPill) {
        ringRef.current.classList.remove('border-white/90', 'bg-black/10', 'mix-blend-difference');
        ringRef.current.classList.add('bg-primary', 'border-primary', 'text-white', 'shadow-lg');
        dotRef.current.style.opacity = '0';
        labelRef.current.textContent =
          next === 'view'
            ? RESTAURANT_CONFIG.uiLabels.viewLabel
            : next === 'drag'
            ? RESTAURANT_CONFIG.uiLabels.dragLabel
            : 'Play';
        labelRef.current.style.display = 'inline';
      } else {
        ringRef.current.classList.add('border-white/90', 'bg-black/10', 'mix-blend-difference');
        ringRef.current.classList.remove('bg-primary', 'border-primary', 'text-white', 'shadow-lg');
        dotRef.current.style.opacity = '1';
        labelRef.current.style.display = 'none';
      }
    };

    const unsub = subscribePointer((pt) => {
      if (!shown) {
        shown = true;
        setVisible(true);
        requestAnimationFrame(() => {
          if (ringRef.current && dotRef.current) {
            ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.18, ease: 'power3.out' });
            ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.18, ease: 'power3.out' });
            dotX = gsap.quickTo(dotRef.current, 'x', { duration: 0.04, ease: 'none' });
            dotY = gsap.quickTo(dotRef.current, 'y', { duration: 0.04, ease: 'none' });
            ringX(pt.x);
            ringY(pt.y);
            dotX(pt.x);
            dotY(pt.y);
          }
        });
        return;
      }

      ringX?.(pt.x);
      ringY?.(pt.y);
      dotX?.(pt.x);
      dotY?.(pt.y);

      const el = document.elementFromPoint(pt.x, pt.y) as HTMLElement | null;
      let nextVariant: CursorVariant = 'default';
      if (el) {
        const cursorAttrEl = el.closest<HTMLElement>('[data-cursor]');
        const attr = cursorAttrEl?.getAttribute('data-cursor');
        if (attr === 'view' || attr === 'drag' || attr === 'play') {
          nextVariant = attr;
        } else if (el.closest('a, button, [role="button"], input, select, textarea, label')) {
          nextVariant = 'link';
        }
      }

      if (nextVariant !== activeVariant) {
        activeVariant = nextVariant;
        applyVariantStyle(nextVariant);
      }
    });

    const handleDown = () => {
      if (ringRef.current) gsap.to(ringRef.current, { scale: 0.82, duration: 0.12 });
      if (dotRef.current) gsap.to(dotRef.current, { scale: 1.5, duration: 0.12 });
    };
    const handleUp = () => {
      if (ringRef.current) gsap.to(ringRef.current, { scale: 1, duration: 0.18 });
      if (dotRef.current) gsap.to(dotRef.current, { scale: 1, duration: 0.18 });
    };
    const handleLeave = () => {
      if (ringRef.current) ringRef.current.style.opacity = '0';
      if (dotRef.current) dotRef.current.style.opacity = '0';
    };
    const handleEnter = () => {
      if (ringRef.current) ringRef.current.style.opacity = '1';
      if (dotRef.current && activeVariant !== 'view' && activeVariant !== 'drag' && activeVariant !== 'play') {
        dotRef.current.style.opacity = '1';
      }
    };

    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);

    return () => {
      unsub();
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
    };
  }, [enabled]);

  if (!enabled || !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55] overflow-hidden"
    >
      <div
        ref={ringRef}
        style={{ width: 34, height: 34, transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)' }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-2 border-white/90 bg-black/10 mix-blend-difference"
      >
        <span
          ref={labelRef}
          style={{ display: 'none' }}
          className="text-[11px] font-bold uppercase tracking-[0.14em] text-white"
        />
      </div>

      <div
        ref={dotRef}
        style={{ transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)' }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-white mix-blend-difference"
      />
    </div>
  );
}
