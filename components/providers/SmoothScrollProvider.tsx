'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Lenis from 'lenis';
import { ensureGsapRegistered, ScrollTrigger } from '@/lib/gsap';
import { useAnimationTier } from '@/hooks/useAnimationTier';
import {
  updatePointerState,
  updateScrollState,
  updateViewportState,
} from '@/lib/perf/runtimeStore';
import {
  initQualityGovernor,
  startQualityGovernor,
  stepQualityGovernor,
} from '@/lib/perf/qualityGovernor';
import {
  registerLenisInstance,
  registerTickerDriver,
  runDevGuardrailAudit,
} from '@/lib/perf/guardrails';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';

interface SmoothScrollContextValue {
  lockScroll: (reason: string) => void;
  unlockScroll: (reason: string) => void;
  scrollToTarget: (target: string | number) => void;
  refreshTriggers: () => void;
  transitioning: boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lockScroll: () => {},
  unlockScroll: () => {},
  scrollToTarget: () => {},
  refreshTriggers: () => {},
  transitioning: false,
});

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const tier = useAnimationTier();
  const lenisRef = useRef<Lenis | null>(null);
  const locksRef = useRef<Set<string>>(new Set());
  const wipeTimerRef = useRef<number | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const applyLockState = useCallback(() => {
    const isLocked = locksRef.current.size > 0;
    if (isLocked) {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
  }, []);

  const lockScroll = useCallback(
    (reason: string) => {
      locksRef.current.add(reason);
      applyLockState();
    },
    [applyLockState]
  );

  const unlockScroll = useCallback(
    (reason: string) => {
      locksRef.current.delete(reason);
      applyLockState();
    },
    [applyLockState]
  );

  const refreshTriggers = useCallback(() => {
    ensureGsapRegistered();
    lenisRef.current?.resize();
    ScrollTrigger.refresh();
    runDevGuardrailAudit();
  }, []);

  // Global passive pointermove + ResizeObserver + debounced ScrollTrigger.refresh
  useEffect(() => {
    initQualityGovernor();
    updateViewportState(window.innerWidth, window.innerHeight);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      updatePointerState(e.clientX, e.clientY);
    };

    let resizeTimer: number | null = null;
    const handleViewportChange = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        updateViewportState(window.innerWidth, window.innerHeight);
        ScrollTrigger.refresh();
        runDevGuardrailAudit();
      }, 200);
    };

    const resizeObs = new ResizeObserver(handleViewportChange);
    resizeObs.observe(document.documentElement);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('orientationchange', handleViewportChange, { passive: true });

    if (!RESTAURANT_CONFIG.features.loader) {
      startQualityGovernor();
    }

    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('orientationchange', handleViewportChange);
    };
  }, []);

  // Single Lenis + single gsap.ticker driver + shared scroll store
  useEffect(() => {
    const gsap = ensureGsapRegistered();
    const unregisterDriver = registerTickerDriver();

    if (tier === 'reduced') {
      lenisRef.current = null;
      const onNativeScroll = () => {
        const y = window.scrollY;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        updateScrollState({
          y,
          velocity: 0,
          direction: 1,
          progress: Math.min(1, Math.max(0, y / max)),
        });
      };
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      const govTick = () => stepQualityGovernor(performance.now());
      gsap.ticker.add(govTick);
      ScrollTrigger.refresh();
      return () => {
        window.removeEventListener('scroll', onNativeScroll);
        gsap.ticker.remove(govTick);
        unregisterDriver();
      };
    }

    const unregisterLenis = registerLenisInstance();
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: false,
    });

    lenisRef.current = lenis;

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = e.scroll ?? window.scrollY;
      const vel = e.velocity ?? 0;
      const speedMult = Math.min(2.6, 1 + Math.abs(vel) * 0.04);
      document.documentElement.style.setProperty('--marquee-speed', speedMult.toFixed(3));
      updateScrollState({
        y,
        velocity: vel,
        direction: vel >= 0 ? 1 : -1,
        progress: Math.min(1, Math.max(0, y / max)),
      });
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
      stepQualityGovernor(performance.now());
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    if (locksRef.current.size > 0) {
      lenis.stop();
    }

    const onLoadRefresh = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', onLoadRefresh, { passive: true });

    const tierRefreshTimer = window.setTimeout(() => {
      lenis.resize();
      ScrollTrigger.refresh();
      runDevGuardrailAudit();
    }, 120);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        lenis.resize();
        ScrollTrigger.refresh();
        runDevGuardrailAudit();
      });
    }

    return () => {
      window.clearTimeout(tierRefreshTimer);
      window.removeEventListener('load', onLoadRefresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      unregisterLenis();
      unregisterDriver();
    };
  }, [tier]);

  useEffect(() => {
    return () => {
      if (wipeTimerRef.current !== null) {
        window.clearTimeout(wipeTimerRef.current);
      }
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, []);

  const scrollToTarget = useCallback(
    (target: string | number) => {
      if (tier === 'reduced') {
        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'auto' });
        } else {
          document.querySelector(target)?.scrollIntoView({ behavior: 'auto' });
        }
        return;
      }

      setTransitioning(true);
      if (wipeTimerRef.current !== null) {
        window.clearTimeout(wipeTimerRef.current);
      }

      const executeScroll = () => {
        if (lenisRef.current) {
          if (typeof target === 'number') {
            lenisRef.current.scrollTo(target, { duration: 1.0 });
          } else {
            const el = document.querySelector<HTMLElement>(target);
            if (el) {
              lenisRef.current.scrollTo(el, { offset: -72, duration: 1.05 });
            }
          }
        } else if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'smooth' });
        } else {
          document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
        }
      };

      window.setTimeout(executeScroll, 120);
      wipeTimerRef.current = window.setTimeout(() => {
        setTransitioning(false);
      }, 520);
    },
    [tier]
  );

  const value = useMemo(
    () => ({
      lockScroll,
      unlockScroll,
      scrollToTarget,
      refreshTriggers,
      transitioning,
    }),
    [lockScroll, unlockScroll, scrollToTarget, refreshTriggers, transitioning]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}
