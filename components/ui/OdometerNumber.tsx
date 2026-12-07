'use client';

import React from 'react';
import { splitOdometerTokens } from '@/lib/motion';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';

interface OdometerNumberProps {
  value: string | number;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function OdometerNumber({ value, className = '' }: OdometerNumberProps) {
  const tier = useMotionTierContext();
  const str = String(value);

  if (tier === 'reduced' || !RESTAURANT_CONFIG.features.odometer) {
    return <span className={`tabular-nums ${className}`}>{str}</span>;
  }

  const tokens = splitOdometerTokens(str);

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`} aria-label={str}>
      {tokens.map((tok, idx) => {
        if (!tok.isDigit) {
          return (
            <span key={`${tok.id}-${idx}`} aria-hidden="true">
              {tok.char}
            </span>
          );
        }

        // Key from right side so tens/ones columns keep stable identity when 99 -> 100 adds a hundreds column
        const rightKey = `col-r-${tokens.length - idx}`;

        return (
          <span
            key={rightKey}
            aria-hidden="true"
            className="relative inline-block h-[1.12em] overflow-hidden align-bottom"
          >
            <span
              className="flex flex-col transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translate3d(0, -${tok.digit * 10}%, 0)`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1.12em] leading-[1.12em] text-center">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
