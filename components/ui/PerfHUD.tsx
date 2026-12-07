'use client';

import React, { useEffect, useState } from 'react';
import { ScrollTrigger } from '@/lib/gsap';
import { getMeasuredFps, getQualityLevel, QualityLevel } from '@/lib/perf/qualityGovernor';

interface HudStats {
  fps: number;
  triggers: number;
  canvases: number;
  quality: QualityLevel;
  domNodes: number;
}

export function PerfHUD() {
  const [enabled, setEnabled] = useState(false);
  const [stats, setStats] = useState<HudStats>({
    fps: 60,
    triggers: 0,
    canvases: 0,
    quality: 'L3',
    domNodes: 0,
  });

  useEffect(() => {
    const hasParam =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('perf') === '1';
    if (process.env.NODE_ENV === 'development' || hasParam) {
      setEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const sample = () => {
      setStats({
        fps: getMeasuredFps(),
        triggers: ScrollTrigger.getAll().filter((t) => t.isActive).length,
        canvases: document.querySelectorAll('canvas').length,
        quality: getQualityLevel(),
        domNodes: document.querySelectorAll('*').length,
      });
    };

    sample();
    const id = window.setInterval(sample, 1000);
    return () => window.clearInterval(id);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <aside
      aria-label="Performance HUD"
      className="fixed top-20 left-3 z-[82] rounded-lg border border-borderc bg-ink/90 text-bg px-3 py-2 font-mono text-[11px] leading-relaxed shadow-editorial pointer-events-none select-none"
    >
      <div className="font-bold text-accent uppercase tracking-wider">Perf HUD</div>
      <div>FPS: {stats.fps} · Tier: {stats.quality}</div>
      <div>ScrollTriggers: {stats.triggers}</div>
      <div>Canvases: {stats.canvases} · DOM: {stats.domNodes}</div>
    </aside>
  );
}
