'use client';

import React, { useEffect, useRef } from 'react';
import { getTiltTransform } from '@/lib/motion';
import { ensureGsapRegistered } from '@/lib/gsap';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useQuality } from '@/hooks/useQuality';
import { ShineSweep } from './ShineSweep';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * 3D Tilt Card driven by gsap.quickTo + CSS variables (zero setState on pointermove).
 */
export function TiltCard({ children, className = '', maxTilt = 7 }: TiltCardProps) {
  const tier = useMotionTierContext();
  const quality = useQuality();
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const quickRX = useRef<((v: number) => void) | null>(null);
  const quickRY = useRef<((v: number) => void) | null>(null);

  const allowTilt = tier === 'full' && (quality === 'L3' || quality === 'L2');

  useEffect(() => {
    if (!allowTilt || !cardRef.current) return;
    const gsap = ensureGsapRegistered();
    gsap.set(cardRef.current, { transformPerspective: 1000 });
    quickRX.current = gsap.quickTo(cardRef.current, 'rotationX', { duration: 0.25, ease: 'power3.out' });
    quickRY.current = gsap.quickTo(cardRef.current, 'rotationY', { duration: 0.25, ease: 'power3.out' });
    return () => {
      quickRX.current = null;
      quickRY.current = null;
    };
  }, [allowTilt]);

  const handleEnter = () => {
    if (!allowTilt || !cardRef.current) return;
    rectRef.current = cardRef.current.getBoundingClientRect();
    cardRef.current.style.willChange = 'transform';
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!allowTilt || !cardRef.current) return;
    const rect = rectRef.current ?? cardRef.current.getBoundingClientRect();
    const { rotateX, rotateY, glareX, glareY } = getTiltTransform(
      e.clientX,
      e.clientY,
      rect,
      maxTilt
    );
    quickRX.current?.(rotateX);
    quickRY.current?.(rotateY);
    if (glareRef.current && quality === 'L3') {
      glareRef.current.style.opacity = '0.22';
      glareRef.current.style.background = `radial-gradient(circle at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgb(var(--rgb-bg) / 0.65), transparent 55%)`;
    }
  };

  const handleLeave = () => {
    rectRef.current = null;
    quickRX.current?.(0);
    quickRY.current?.(0);
    if (glareRef.current) glareRef.current.style.opacity = '0';
    if (cardRef.current) cardRef.current.style.willChange = 'auto';
  };

  return (
    <div
      ref={cardRef}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`perf-card relative overflow-hidden ${className}`}
    >
      {children}
      <ShineSweep />
      {allowTilt && quality === 'L3' && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-inherit opacity-0 transition-opacity duration-300"
        />
      )}
    </div>
  );
}
