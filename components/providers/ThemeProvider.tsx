'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { buildThemeCssVariables, resolveActivePreset } from '@/lib/theme-vars';

type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  canToggle: boolean;
  toggleMode: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'light',
  canToggle: false,
  toggleMode: () => {},
});

function getDefaultMode(): ThemeMode {
  if (RESTAURANT_CONFIG.themeMode === 'dark') return 'dark';
  if (RESTAURANT_CONFIG.themeMode === 'light') return 'light';
  return resolveActivePreset().defaultMode;
}

interface RevealWipe {
  x: number;
  y: number;
  targetBg: string;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(getDefaultMode);
  const [wipe, setWipe] = useState<RevealWipe | null>(null);
  const canToggle =
    RESTAURANT_CONFIG.allowThemeToggle && RESTAURANT_CONFIG.themeMode === 'mixed';

  useEffect(() => {
    if (!canToggle) return;
    try {
      const saved = window.localStorage.getItem('restaurant-theme-mode');
      if (saved === 'light' || saved === 'dark') {
        setMode(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, [canToggle]);

  useEffect(() => {
    const vars = buildThemeCssVariables(mode);
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
    root.setAttribute('data-theme', mode);
  }, [mode]);

  const toggleMode = useCallback(
    (origin?: { x: number; y: number }) => {
      if (!canToggle) return;
      const nextMode: ThemeMode = mode === 'light' ? 'dark' : 'light';
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const applyNext = () => {
        setMode(nextMode);
        try {
          window.localStorage.setItem('restaurant-theme-mode', nextMode);
        } catch {
          // Ignore storage errors
        }
      };

      if (prefersReduced || !origin) {
        applyNext();
        return;
      }

      const nextVars = buildThemeCssVariables(nextMode);
      setWipe({
        x: origin.x,
        y: origin.y,
        targetBg: nextVars['--color-bg'],
      });

      window.setTimeout(() => {
        applyNext();
      }, 210);

      window.setTimeout(() => {
        setWipe(null);
      }, 640);
    },
    [canToggle, mode]
  );

  return (
    <ThemeContext.Provider value={{ mode, canToggle, toggleMode }}>
      {children}
      {wipe && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[85] animate-theme-circle-wipe"
          style={
            {
              backgroundColor: wipe.targetBg,
              '--wipe-x': `${wipe.x}px`,
              '--wipe-y': `${wipe.y}px`,
            } as React.CSSProperties
          }
        />
      )}
    </ThemeContext.Provider>
  );
}

export function useThemeMode(): ThemeContextValue {
  return useContext(ThemeContext);
}
