'use client';

import React, { useEffect } from 'react';
import { useInView } from '@/hooks/useInView';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

interface LazySectionProps {
  children: React.ReactNode;
  minHeight?: string;
  rootMargin?: string;
  id?: string;
}

/**
 * Mounts heavy below-the-fold sections when approaching the viewport
 * and refreshes GSAP ScrollTrigger coordinates once mounted.
 */
export function LazySection({
  children,
  minHeight = '520px',
  rootMargin = '600px',
  id,
}: LazySectionProps) {
  const [ref, nearViewport] = useInView<HTMLDivElement>({ rootMargin, once: true });
  const { refreshTriggers } = useSmoothScroll();

  useEffect(() => {
    if (!nearViewport) return;
    const t1 = window.setTimeout(() => refreshTriggers(), 60);
    const t2 = window.setTimeout(() => refreshTriggers(), 350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [nearViewport, refreshTriggers]);

  if (nearViewport) {
    return <>{children}</>;
  }

  return (
    <div
      id={id}
      ref={ref}
      aria-hidden="true"
      className="perf-section w-full bg-bg"
      style={{ minHeight }}
    />
  );
}
