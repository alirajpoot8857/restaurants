'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { resolveThemeFeatures } from '@/lib/theme-vars';
import { subscribeSharedTick } from '@/lib/motion';
import { startQualityGovernor } from '@/lib/perf/qualityGovernor';
import { LoaderThemeDoodle } from '@/components/doodles/DoodleLibrary';
import { OdometerNumber } from './OdometerNumber';
import { useHydrated } from '@/hooks/useHydrated';

const STORAGE_KEY = 'restaurant_intro_seen_v1';

export function IntroLoader() {
  const hydrated = useHydrated();
  const tier = useMotionTierContext();
  const { lockScroll, unlockScroll, refreshTriggers } = useSmoothScroll();
  const { loaderReveal, preset } = resolveThemeFeatures();

  const [dismissed, setDismissed] = useState(false);
  const [alreadySeen, setAlreadySeen] = useState(false);
  const [displayPct, setDisplayPct] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);
  const [showBigWord, setShowBigWord] = useState(false);
  const liquidRectRef = useRef<SVGRectElement>(null);
  const startedAtRef = useRef<number | null>(null);

  const messages =
    RESTAURANT_CONFIG.loader.messages.length > 0
      ? RESTAURANT_CONFIG.loader.messages
      : preset.defaultLoaderMessages;

  const completionWord =
    RESTAURANT_CONFIG.loader.completionWord || preset.defaultCompletionWord;

  const enabled = RESTAURANT_CONFIG.features.loader;

  useEffect(() => {
    if (!hydrated || !enabled) return;
    try {
      if (window.sessionStorage.getItem(STORAGE_KEY) === '1') {
        setAlreadySeen(true);
        setDismissed(true);
        startQualityGovernor();
      }
    } catch {
      // Ignore storage errors
    }
  }, [hydrated, enabled]);

  const finishLoader = useCallback(() => {
    setDismissed((prev) => {
      if (prev) return prev;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      startQualityGovernor();
      return true;
    });
  }, []);

  useEffect(() => {
    if (!hydrated || !enabled || dismissed || alreadySeen) {
      unlockScroll('loader');
      return;
    }

    lockScroll('loader');

    const totalDuration =
      tier === 'reduced'
        ? 450
        : tier === 'lite'
        ? Math.min(1400, RESTAURANT_CONFIG.loader.durationMs * 0.65)
        : Math.min(2200, RESTAURANT_CONFIG.loader.durationMs);

    if (startedAtRef.current === null) {
      startedAtRef.current = performance.now();
    }
    const start = startedAtRef.current;
    let lastOdoUpdate = 0;
    let lastMsg = -1;
    let done = false;

    const unsubTick = subscribeSharedTick((now) => {
      if (done) return;
      const elapsed = Math.max(0, now - start);
      const rawPct = Math.min(100, (elapsed / totalDuration) * 100);
      const pct = Math.round(rawPct);

      // Smoothly fill SVG bowl every frame via direct attribute write
      if (liquidRectRef.current) {
        liquidRectRef.current.setAttribute('y', String(44 - (rawPct / 100) * 40));
      }

      // Step odometer display cleanly every ~90ms so CSS 200ms roll is crisp and always hits 100
      if (pct >= 100) {
        done = true;
        setDisplayPct(100);
        setShowBigWord(true);
      } else if (now - lastOdoUpdate >= 90) {
        lastOdoUpdate = now;
        setDisplayPct(pct);
      }

      const nextMsg = Math.min(
        messages.length - 1,
        Math.floor((pct / 100) * messages.length)
      );
      if (nextMsg !== lastMsg) {
        lastMsg = nextMsg;
        setMsgIndex(nextMsg);
      }
    });

    const exitTimer = window.setTimeout(() => {
      setDisplayPct(100);
      setShowBigWord(true);
      finishLoader();
    }, Math.max(300, totalDuration - (performance.now() - start) + (tier === 'reduced' ? 120 : 680)));

    const safetyTimer = window.setTimeout(() => {
      finishLoader();
    }, 4500);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        finishLoader();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      unsubTick();
      window.clearTimeout(exitTimer);
      window.clearTimeout(safetyTimer);
      window.removeEventListener('keydown', handleKey);
      unlockScroll('loader');
    };
  }, [
    hydrated,
    enabled,
    dismissed,
    alreadySeen,
    tier,
    messages.length,
    lockScroll,
    unlockScroll,
    finishLoader,
  ]);

  useEffect(() => {
    if (dismissed) {
      unlockScroll('loader');
      const t = window.setTimeout(() => refreshTriggers(), 180);
      return () => window.clearTimeout(t);
    }
  }, [dismissed, unlockScroll, refreshTriggers]);

  if (!enabled || alreadySeen) return null;

  const getExitVariant = () => {
    if (tier === 'reduced') return { opacity: 0, transition: { duration: 0.25 } };
    if (loaderReveal === 'circle') {
      return {
        clipPath: 'circle(0% at 50% 50%)',
        transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
      };
    }
    if (loaderReveal === 'shutter') {
      return {
        y: '-100%',
        transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
      };
    }
    if (loaderReveal === 'diagonal') {
      return {
        clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)',
        transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
      };
    }
    return {
      opacity: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    };
  };

  return (
    <AnimatePresence>
      {!dismissed && (
        <m.div
          role="dialog"
          aria-modal="true"
          aria-label="Loading restaurant experience"
          onClick={finishLoader}
          initial={{
            opacity: 1,
            clipPath:
              loaderReveal === 'diagonal'
                ? 'polygon(0 0, 100% 0, 100% 100%, 0 100%)'
                : 'circle(150% at 50% 50%)',
            y: 0,
          }}
          exit={getExitVariant()}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-between bg-ink text-bg px-6 py-10 cursor-pointer select-none overflow-hidden"
        >
          {loaderReveal === 'curtains' && tier !== 'reduced' && (
            <>
              <m.div
                aria-hidden="true"
                exit={{ x: '-100%' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-ink"
              />
              <m.div
                aria-hidden="true"
                exit={{ x: '100%' }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-ink"
              />
            </>
          )}

          <div className="relative z-10 flex w-full max-w-6xl items-center justify-between text-xs uppercase tracking-[0.22em] text-bg/70">
            <span>{RESTAURANT_CONFIG.name}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                finishLoader();
              }}
              className="rounded-full border border-bg/25 px-3.5 py-1 text-[11px] text-bg/85 hover:bg-bg/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {RESTAURANT_CONFIG.uiLabels.skipLoader}
            </button>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center max-w-2xl">
            <div className="relative mb-6 flex items-center justify-center text-accent">
              <LoaderThemeDoodle className="w-24 h-24 md:w-28 md:h-28" />
              <svg
                viewBox="0 0 80 44"
                className="w-16 h-9 absolute -bottom-2 text-primary"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id="loader-bowl-clip">
                    <path d="M8 6 H72 C72 28 58 40 40 40 C22 40 8 28 8 6 Z" />
                  </clipPath>
                </defs>
                <g clipPath="url(#loader-bowl-clip)">
                  <rect
                    ref={liquidRectRef}
                    x="0"
                    y="44"
                    width="80"
                    height="44"
                    fill="currentColor"
                    fillOpacity="0.85"
                  />
                </g>
                <path
                  d="M8 6 H72 C72 28 58 40 40 40 C22 40 8 28 8 6 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
              </svg>
            </div>

            {!showBigWord ? (
              <AnimatePresence mode="wait">
                <m.p
                  key={msgIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="font-display text-xl sm:text-2xl md:text-3xl text-bg font-medium leading-snug"
                >
                  {messages[msgIndex]}
                </m.p>
              </AnimatePresence>
            ) : (
              <p
                className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-accent tracking-tight [perspective:500px]"
                aria-label={completionWord}
              >
                {Array.from(completionWord).map((char, idx) => (
                  <m.span
                    key={`${char}-${idx}`}
                    aria-hidden="true"
                    initial={tier === 'reduced' ? { opacity: 0 } : { rotateX: -90, opacity: 0 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    transition={{
                      duration: 0.42,
                      delay: tier === 'reduced' ? 0 : idx * 0.035,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="inline-block whitespace-pre"
                  >
                    {char}
                  </m.span>
                ))}
              </p>
            )}
          </div>

          <div className="relative z-10 flex w-full max-w-6xl items-end justify-between">
            <span className="text-xs uppercase tracking-[0.2em] text-bg/60">
              {RESTAURANT_CONFIG.location.city} · {RESTAURANT_CONFIG.cuisineLabel}
            </span>
            <div className="font-display text-5xl sm:text-6xl font-bold text-bg flex items-baseline">
              <OdometerNumber value={String(displayPct).padStart(2, '0')} />
              <span className="text-accent text-2xl ml-1">%</span>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
