'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·*';

interface ScrambleTextProps {
  text: string;
  className?: string;
}

export function ScrambleText({ text, className = '' }: ScrambleTextProps) {
  const tier = useMotionTierContext();
  const [display, setDisplay] = useState(text);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplay(text);
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    };
  }, [text]);

  const triggerScramble = () => {
    if (tier !== 'full') return;
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);

    let iteration = 0;
    intervalRef.current = window.setInterval(() => {
      const next = text
        .split('')
        .map((char, idx) => {
          if (char === ' ' || char === '·') return char;
          if (idx < iteration) return text[idx];
          return CHARS[(idx * 7 + Math.floor(iteration * 3)) % CHARS.length];
        })
        .join('');
      setDisplay(next);
      iteration += 0.6;
      if (iteration >= text.length) {
        if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
        setDisplay(text);
      }
    }, 28);
  };

  return (
    <span onMouseEnter={triggerScramble} className={className}>
      {display}
    </span>
  );
}
