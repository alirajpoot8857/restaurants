'use client';

type ConfettiListener = (x: number, y: number) => void;

const listeners = new Set<ConfettiListener>();

export function triggerConfettiBurst(x?: number, y?: number): void {
  if (typeof window === 'undefined') return;
  const cx = x ?? window.innerWidth / 2;
  const cy = y ?? window.innerHeight / 2;
  listeners.forEach((fn) => fn(cx, cy));
}

export function subscribeConfettiBurst(fn: ConfettiListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
