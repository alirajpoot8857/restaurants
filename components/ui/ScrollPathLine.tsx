'use client';

import React, { useEffect, useRef } from 'react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { ensureGsapRegistered } from '@/lib/gsap';
import { prepareSvgPathDraw, setSvgPathDrawProgress } from '@/lib/motion';

export function ScrollPathLine() {
  const tier = useMotionTierContext();
  const pathRef = useRef<SVGPathElement>(null);

  const enabled =
    tier === 'full' &&
    RESTAURANT_CONFIG.features.scrollPathLine &&
    RESTAURANT_CONFIG.animationSettings.intensity === 'max';

  useEffect(() => {
    if (!enabled || !pathRef.current) return;
    const gsap = ensureGsapRegistered();
    const pathEl = pathRef.current;
    const totalLength = prepareSvgPathDraw(pathEl);

    const ctx = gsap.context(() => {
      gsap.to(
        { p: 0 },
        {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.4,
            onUpdate: (self) => {
              setSvgPathDrawProgress(pathEl, totalLength, self.progress);
            },
          },
        }
      );
    });

    return () => ctx.revert();
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="hidden lg:block pointer-events-none fixed inset-y-0 right-4 z-[36] w-10 opacity-35"
    >
      <svg
        viewBox="0 0 40 1000"
        preserveAspectRatio="none"
        className="h-full w-full text-primary"
        fill="none"
      >
        <path
          ref={pathRef}
          d="M20 0 C34 120, 6 240, 20 360 C34 480, 6 600, 20 720 C34 840, 6 920, 20 1000"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
