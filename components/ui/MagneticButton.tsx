'use client';

import React, { useEffect, useRef } from 'react';
import { getMagneticOffset } from '@/lib/motion';
import { ensureGsapRegistered } from '@/lib/gsap';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
  strength?: number;
  cursorLabel?: string;
  enableTextRoll?: boolean;
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  href,
  type = 'button',
  disabled = false,
  ariaLabel,
  strength = 14,
  cursorLabel,
  enableTextRoll = true,
}: MagneticButtonProps) {
  const tier = useMotionTierContext();
  const ref = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const sweepRef = useRef<HTMLSpanElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const quickX = useRef<((v: number) => void) | null>(null);
  const quickY = useRef<((v: number) => void) | null>(null);

  useEffect(() => {
    if (tier !== 'full' || !ref.current) return;
    const gsap = ensureGsapRegistered();
    quickX.current = gsap.quickTo(ref.current, 'x', { duration: 0.25, ease: 'power3.out' });
    quickY.current = gsap.quickTo(ref.current, 'y', { duration: 0.25, ease: 'power3.out' });
    return () => {
      quickX.current = null;
      quickY.current = null;
    };
  }, [tier]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (tier !== 'full' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    rectRef.current = rect;
    if (sweepRef.current) {
      const x = Math.round(((e.clientX - rect.left) / (rect.width || 1)) * 100);
      const y = Math.round(((e.clientY - rect.top) / (rect.height || 1)) * 100);
      sweepRef.current.style.clipPath = `circle(150% at ${x}% ${y}%)`;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (tier !== 'full' || disabled || !ref.current) return;
    const rect = rectRef.current ?? ref.current.getBoundingClientRect();
    const { x, y } = getMagneticOffset(e.clientX, e.clientY, rect, strength);
    quickX.current?.(x);
    quickY.current?.(y);
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    quickX.current?.(0);
    quickY.current?.(0);
    if (sweepRef.current) {
      sweepRef.current.style.clipPath = 'circle(0% at 50% 50%)';
    }
  };

  const doRoll =
    enableTextRoll && tier !== 'reduced' && RESTAURANT_CONFIG.features.buttonTextRoll;

  const sharedClasses = `group relative overflow-hidden inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg select-none ${className}`;

  const content = (
    <>
      {tier === 'full' && (
        <span
          ref={sweepRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-ink/15 transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ clipPath: 'circle(0% at 50% 50%)' }}
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center overflow-hidden">
        {doRoll ? (
          <>
            <span className="inline-flex items-center gap-2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
              {children}
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-0 inline-flex items-center justify-center gap-2 translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
            >
              {children}
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-2">{children}</span>
        )}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        aria-label={ariaLabel}
        data-cursor={cursorLabel}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={onClick}
        className={sharedClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      data-cursor={cursorLabel}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      className={sharedClasses}
    >
      {content}
    </button>
  );
}
