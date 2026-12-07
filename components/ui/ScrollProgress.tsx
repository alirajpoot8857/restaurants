'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { subscribeScroll } from '@/lib/perf/runtimeStore';

/**
 * Driven exclusively by shared scrollStore with direct DOM style writes (zero setState on scroll).
 */
export function ScrollProgress() {
  const { scrollToTarget } = useSmoothScroll();
  const barRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);

  const circumference = 2 * Math.PI * 19;

  useEffect(() => {
    const updateVisual = (ratio: number) => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (circleRef.current) {
        circleRef.current.setAttribute(
          'stroke-dashoffset',
          String(circumference * (1 - ratio))
        );
      }
      if (btnRef.current) {
        const show = ratio > 0.14;
        btnRef.current.style.opacity = show ? '1' : '0';
        btnRef.current.style.pointerEvents = show ? 'auto' : 'none';
        btnRef.current.style.transform = show ? 'translate3d(0,0,0)' : 'translate3d(0,16px,0)';
      }
    };

    updateVisual(0);
    return subscribeScroll((st) => updateVisual(st.progress));
  }, [circumference]);

  const showBar = RESTAURANT_CONFIG.features.scrollProgress;
  const showBackTop = RESTAURANT_CONFIG.features.backToTop;

  return (
    <>
      {showBar && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 z-[65] h-[3px] bg-transparent pointer-events-none"
        >
          <div
            ref={barRef}
            className="h-full origin-left bg-gradient-to-r from-primary via-accent to-secondary"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      )}

      {showBackTop && (
        <button
          ref={btnRef}
          type="button"
          onClick={() => scrollToTarget(0)}
          aria-label={RESTAURANT_CONFIG.uiLabels.backToTop}
          style={{ opacity: 0, pointerEvents: 'none', transform: 'translate3d(0,16px,0)' }}
          className="fixed bottom-20 md:bottom-7 right-5 z-[46] group flex h-12 w-12 items-center justify-center rounded-full bg-surface/95 text-ink shadow-editorial border border-borderc transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <svg
            viewBox="0 0 44 44"
            className="absolute inset-0 h-full w-full -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.16"
              strokeWidth="2.5"
            />
            <circle
              ref={circleRef}
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference}
            />
          </svg>
          <ArrowUp className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
        </button>
      )}
    </>
  );
}
