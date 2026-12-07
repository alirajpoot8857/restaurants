'use client';

import React from 'react';
import { DoodleSetKey } from '@/config/themes';
import { resolveThemeFeatures } from '@/lib/theme-vars';

interface DoodleProps {
  className?: string;
  setKey?: DoodleSetKey;
}

export function LoaderThemeDoodle({ className = 'w-24 h-24' }: { className?: string }) {
  const { doodleSet } = resolveThemeFeatures();

  if (doodleSet === 'royal') {
    return (
      <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path
          d="M60 12C76 28 96 42 96 68C96 89 80 104 60 104C40 104 24 89 24 68C24 42 44 28 60 12Z"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="loader-draw-path"
        />
        <path
          d="M60 28C70 40 78 52 78 68C78 79 70 88 60 88C50 88 42 79 42 68C42 52 50 40 60 28Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="loader-draw-path"
        />
        <circle cx="60" cy="64" r="5" stroke="currentColor" strokeWidth="2" className="loader-draw-path" />
      </svg>
    );
  }

  if (doodleSet === 'flame') {
    return (
      <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path
          d="M62 14C65 36 86 44 86 70C86 90 74 104 58 104C40 104 30 90 30 72C30 56 40 46 46 36C48 48 56 50 58 38C59 28 60 20 62 14Z"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className="loader-draw-path"
        />
        <path
          d="M58 60C64 68 68 74 68 82C68 90 64 95 58 95C52 95 48 90 48 82C48 74 52 67 58 60Z"
          stroke="currentColor"
          strokeWidth="2"
          className="loader-draw-path"
        />
      </svg>
    );
  }

  if (doodleSet === 'coastal') {
    return (
      <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path
          d="M22 76C22 46 40 24 60 24C80 24 98 46 98 76L60 94L22 76Z"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className="loader-draw-path"
        />
        <path d="M60 24V94M40 32L54 90M80 32L66 90" stroke="currentColor" strokeWidth="1.8" className="loader-draw-path" />
      </svg>
    );
  }

  if (doodleSet === 'bakery') {
    return (
      <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <path
          d="M22 72C22 50 38 34 60 34C82 34 98 50 98 72C98 84 86 90 60 90C34 90 22 84 22 72Z"
          stroke="currentColor"
          strokeWidth="2.5"
          className="loader-draw-path"
        />
        <path d="M44 38L48 88M76 38L72 88M60 34V90" stroke="currentColor" strokeWidth="2" className="loader-draw-path" />
      </svg>
    );
  }

  if (doodleSet === 'minimal') {
    return (
      <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
        <circle cx="60" cy="60" r="42" stroke="currentColor" strokeWidth="1.5" className="loader-draw-path" />
        <path d="M60 18V102M18 60H102" stroke="currentColor" strokeWidth="1.2" className="loader-draw-path" />
        <circle cx="60" cy="60" r="10" stroke="currentColor" strokeWidth="1.5" className="loader-draw-path" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <path
        d="M20 76C20 50 38 34 60 34C82 34 100 50 100 76"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="loader-draw-path"
      />
      <path d="M14 78H106" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="loader-draw-path" />
      <circle cx="60" cy="27" r="5" stroke="currentColor" strokeWidth="2.2" className="loader-draw-path" />
      <path
        d="M46 58C48 48 56 44 64 46C72 48 75 56 70 62C65 68 52 68 48 62"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="loader-draw-path"
      />
    </svg>
  );
}

export function AccentDoodle({
  variant = 'swirl',
  className = 'w-12 h-12',
}: {
  variant?: 'swirl' | 'herb' | 'spark' | 'pasta';
  className?: string;
} & DoodleProps) {
  if (variant === 'herb') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 52C20 34 34 20 52 12C48 30 36 44 12 52Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M12 52L42 22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'spark') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M32 6L37 26L58 32L37 38L32 58L27 38L6 32L27 26L32 6Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === 'pasta') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 20L24 32L12 44V20ZM52 20L40 32L52 44V20Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="24" y="25" width="16" height="14" rx="4" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 42C18 22 38 14 48 24C56 32 48 48 34 46C24 44 22 32 30 28C36 25 42 30 38 36"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * 100% theme-token driven ingredient SVGs (currentColor + CSS vars, zero hard-coded hexes).
 */
export function IngredientSvg({
  ingredientKey,
  className = 'w-20 h-20',
}: {
  ingredientKey: 'flour' | 'tomato' | 'cheese' | 'herb' | 'flame';
  className?: string;
}) {
  switch (ingredientKey) {
    case 'flour':
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
          <ellipse cx="50" cy="60" rx="38" ry="18" fill="currentColor" fillOpacity="0.92" />
          <ellipse
            cx="50"
            cy="56"
            rx="28"
            ry="12"
            stroke="var(--color-primary)"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            strokeDasharray="4 4"
          />
          <circle cx="24" cy="40" r="3" fill="currentColor" />
          <circle cx="76" cy="36" r="2.5" fill="currentColor" />
          <circle cx="52" cy="30" r="2" fill="currentColor" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
          <circle cx="50" cy="56" r="26" fill="currentColor" />
          <path
            d="M50 28C45 20 35 22 38 30M50 28C55 18 66 22 61 30M50 28V18"
            stroke="var(--color-secondary)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M36 48C38 42 43 40 48 40"
            stroke="var(--color-bg)"
            strokeOpacity="0.5"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'cheese':
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
          <path
            d="M22 56C22 42 36 34 50 36C64 38 78 44 78 58C78 70 64 76 48 76C32 76 22 68 22 56Z"
            fill="currentColor"
            stroke="var(--color-border)"
            strokeWidth="2.5"
          />
          <circle cx="40" cy="54" r="4" fill="var(--color-bg)" fillOpacity="0.7" />
          <circle cx="58" cy="60" r="5" fill="var(--color-bg)" fillOpacity="0.7" />
        </svg>
      );
    case 'herb':
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
          <path d="M24 72C28 42 48 24 76 22C74 52 54 70 24 72Z" fill="currentColor" />
          <path
            d="M24 72L66 32"
            stroke="var(--color-bg)"
            strokeOpacity="0.75"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'flame':
      return (
        <svg viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
          <path
            d="M52 16C56 34 74 42 74 62C74 77 63 86 50 86C36 86 26 76 26 62C26 49 34 40 40 32C42 42 48 44 50 34L52 16Z"
            fill="currentColor"
          />
          <path
            d="M50 52C55 58 58 63 58 70C58 76 54 80 50 80C45 80 42 76 42 70C42 63 46 57 50 52Z"
            fill="var(--color-bg)"
            fillOpacity="0.75"
          />
        </svg>
      );
  }
}

export function EmptyPlateDoodle({ className = 'w-24 h-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r="44" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 4" />
      <circle cx="60" cy="60" r="28" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.6" />
      <path d="M46 56L54 64M54 56L46 64M66 56L74 64M74 56L66 64" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M48 74C54 69 66 69 72 74" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
