'use client';

import { RESTAURANT_CONFIG } from '@/config/restaurant.config';

export type QualityLevel = 'L3' | 'L2' | 'L1' | 'L0';

interface NavigatorPerf extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

const LEVELS: QualityLevel[] = ['L0', 'L1', 'L2', 'L3'];

let currentQuality: QualityLevel = 'L3';
let currentFps = 60;
let initialized = false;
let governorActive = false;
let lowWindows = 0;
let highFpsMs = 0;
let lastChangeMs = 0;
let windowFrames = 0;
let windowStartMs = 0;

const listeners = new Set<() => void>();

function applyQualityToDom(level: QualityLevel) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-quality', level);
  }
}

export function getInitialQualityLevel(): QualityLevel {
  if (typeof window === 'undefined') return 'L2';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'L0';

  const nav = navigator as NavigatorPerf;
  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const saveData = Boolean(nav.connection?.saveData);
  const netType = nav.connection?.effectiveType ?? '4g';
  const smallViewport = window.innerWidth < 768;

  if (saveData || cores <= 2 || memory <= 2 || netType === 'slow-2g' || netType === '2g') {
    return 'L1';
  }
  if (smallViewport || cores <= 4 || memory <= 4 || netType === '3g') {
    return 'L2';
  }
  return 'L3';
}

export function initQualityGovernor(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  currentQuality = getInitialQualityLevel();
  applyQualityToDom(currentQuality);
  listeners.forEach((fn) => fn());
}

export function startQualityGovernor(): void {
  if (!RESTAURANT_CONFIG.performance.governor) return;
  initQualityGovernor();
  governorActive = true;
  windowFrames = 0;
  windowStartMs = performance.now();
  lowWindows = 0;
  highFpsMs = 0;
}

export function stepQualityGovernor(now: number): void {
  if (!governorActive) return;
  if (windowStartMs === 0) windowStartMs = now;
  windowFrames += 1;

  const elapsed = now - windowStartMs;
  if (elapsed < 2000) return;

  currentFps = Math.round((windowFrames * 1000) / elapsed);
  windowFrames = 0;
  windowStartMs = now;

  if (!RESTAURANT_CONFIG.performance.governor) return;

  const canChange = now - lastChangeMs >= 4000;
  const idx = LEVELS.indexOf(currentQuality);

  if (currentFps < 45) {
    lowWindows += 1;
    highFpsMs = 0;
    if (lowWindows >= 2 && canChange && idx > 0) {
      currentQuality = LEVELS[idx - 1];
      lowWindows = 0;
      lastChangeMs = now;
      applyQualityToDom(currentQuality);
      listeners.forEach((fn) => fn());
    }
  } else if (currentFps > 58) {
    lowWindows = 0;
    highFpsMs += elapsed;
    if (highFpsMs >= 5000 && canChange && idx < LEVELS.length - 1) {
      currentQuality = LEVELS[idx + 1];
      highFpsMs = 0;
      lastChangeMs = now;
      applyQualityToDom(currentQuality);
      listeners.forEach((fn) => fn());
    }
  } else {
    lowWindows = 0;
    highFpsMs = 0;
  }
}

export function getQualityLevel(): QualityLevel {
  return currentQuality;
}

export function getMeasuredFps(): number {
  return currentFps;
}

export function subscribeQuality(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
