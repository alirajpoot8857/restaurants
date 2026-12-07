'use client';

export interface ScrollState {
  y: number;
  velocity: number;
  direction: 1 | -1;
  progress: number;
}

export interface PointerState {
  x: number;
  y: number;
  nx: number; // -0.5 .. 0.5
  ny: number; // -0.5 .. 0.5
  pctX: number; // 0 .. 100
  pctY: number; // 0 .. 100
  lastMoveMs: number;
  active: boolean;
}

export interface ViewportState {
  width: number;
  height: number;
}

type ScrollListener = (state: ScrollState) => void;
type PointerListener = (state: PointerState) => void;
type ViewportListener = (state: ViewportState) => void;

export const scrollState: ScrollState = {
  y: 0,
  velocity: 0,
  direction: 1,
  progress: 0,
};

export const pointerState: PointerState = {
  x: -200,
  y: -200,
  nx: 0,
  ny: 0,
  pctX: 50,
  pctY: 50,
  lastMoveMs: 0,
  active: false,
};

export const viewportState: ViewportState = {
  width: 1280,
  height: 800,
};

const scrollListeners = new Set<ScrollListener>();
const pointerListeners = new Set<PointerListener>();
const viewportListeners = new Set<ViewportListener>();

export function updateScrollState(next: Partial<ScrollState>): void {
  Object.assign(scrollState, next);
  scrollListeners.forEach((fn) => fn(scrollState));
}

export function updatePointerState(clientX: number, clientY: number): void {
  const w = viewportState.width || 1;
  const h = viewportState.height || 1;
  pointerState.x = clientX;
  pointerState.y = clientY;
  pointerState.nx = clientX / w - 0.5;
  pointerState.ny = clientY / h - 0.5;
  pointerState.pctX = (clientX / w) * 100;
  pointerState.pctY = (clientY / h) * 100;
  pointerState.lastMoveMs = performance.now();
  pointerState.active = true;

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.style.setProperty('--mx', `${pointerState.pctX.toFixed(2)}%`);
    root.style.setProperty('--my', `${pointerState.pctY.toFixed(2)}%`);
    root.style.setProperty('--mnx', pointerState.nx.toFixed(4));
    root.style.setProperty('--mny', pointerState.ny.toFixed(4));
  }

  pointerListeners.forEach((fn) => fn(pointerState));
}

export function updateViewportState(width: number, height: number): void {
  viewportState.width = width;
  viewportState.height = height;
  viewportListeners.forEach((fn) => fn(viewportState));
}

export function subscribeScroll(fn: ScrollListener): () => void {
  scrollListeners.add(fn);
  return () => scrollListeners.delete(fn);
}

export function subscribePointer(fn: PointerListener): () => void {
  pointerListeners.add(fn);
  return () => pointerListeners.delete(fn);
}

export function subscribeViewport(fn: ViewportListener): () => void {
  viewportListeners.add(fn);
  return () => viewportListeners.delete(fn);
}
