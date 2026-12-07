'use client';

import React, { useState } from 'react';
import { m } from 'framer-motion';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';

interface WaveTextProps {
  text: string;
  className?: string;
}

export function WaveText({ text, className = '' }: WaveTextProps) {
  const tier = useMotionTierContext();
  const [hovered, setHovered] = useState(false);

  if (tier !== 'full') {
    return <span className={className}>{text}</span>;
  }

  // Only split into per-char m.spans while actively hovered, keeping resting DOM lean!
  if (!hovered) {
    return (
      <span
        className={`inline-block ${className}`}
        onMouseEnter={() => setHovered(true)}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      className={`inline-block ${className}`}
      aria-label={text}
      onMouseLeave={() => setHovered(false)}
    >
      {Array.from(text).map((char, idx) => (
        <m.span
          key={`${idx}-${char}`}
          aria-hidden="true"
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 0.4,
            delay: Math.min(idx * 0.016, 0.28),
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block whitespace-pre"
        >
          {char}
        </m.span>
      ))}
    </span>
  );
}
