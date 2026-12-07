import type { Transition, Variants } from 'framer-motion';
import { TrailShape } from '@/config/themes';

export const MOTION_EASINGS = {
  editorial: [0.22, 1, 0.36, 1] as const,
  snappy: [0.16, 1, 0.3, 1] as const,
  smooth: [0.4, 0, 0.2, 1] as const,
  springGentle: { type: 'spring' as const, stiffness: 180, damping: 22, mass: 0.9 },
  springPlayful: { type: 'spring' as const, stiffness: 280, damping: 18, mass: 0.8 },
  springCursor: { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.45 },
};

export const MOTION_DURATIONS = {
  fast: 0.28,
  base: 0.55,
  slow: 0.85,
  reveal: 0.95,
};

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.base,
      ease: MOTION_EASINGS.editorial,
    },
  },
};

export const lineMaskVariant: Variants = {
  hidden: { y: '105%', opacity: 0 },
  visible: (custom = 0) => ({
    y: '0%',
    opacity: 1,
    transition: {
      duration: 0.72,
      delay: custom * 0.06,
      ease: MOTION_EASINGS.editorial,
    },
  }),
};

export const staggerContainerVariant: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

export type SplitMode = 'chars' | 'words' | 'lines';

export interface SplitUnit {
  id: string;
  value: string;
  isSpace: boolean;
}

/**
 * Lightweight custom text splitter (chars / words / lines) replacing paid SplitText.
 */
export function splitTextUnits(text: string, mode: SplitMode): SplitUnit[] {
  if (!text) return [];
  if (mode === 'lines') {
    return text.split('\n').map((line, idx) => ({
      id: `line-${idx}`,
      value: line,
      isSpace: false,
    }));
  }
  if (mode === 'words') {
    return text.split(/(\s+)/).map((token, idx) => ({
      id: `word-${idx}`,
      value: token,
      isSpace: /^\s+$/.test(token),
    }));
  }
  return Array.from(text).map((char, idx) => ({
    id: `char-${idx}`,
    value: char,
    isSpace: char === ' ',
  }));
}

/**
 * Computes magnetic pull offset clamped to strength pixels.
 */
export function getMagneticOffset(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  strength = 18
): { x: number; y: number } {
  const relX = (clientX - (rect.left + rect.width / 2)) / (rect.width / 2 || 1);
  const relY = (clientY - (rect.top + rect.height / 2)) / (rect.height / 2 || 1);
  return {
    x: Math.max(-1, Math.min(1, relX)) * strength,
    y: Math.max(-1, Math.min(1, relY)) * strength,
  };
}

/**
 * Computes 3D tilt rotation and glare coordinates from pointer position.
 */
export function getTiltTransform(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  maxTilt = 8
): { rotateX: number; rotateY: number; glareX: number; glareY: number } {
  const px = (clientX - rect.left) / (rect.width || 1);
  const py = (clientY - rect.top) / (rect.height || 1);
  const clampedX = Math.max(0, Math.min(1, px));
  const clampedY = Math.max(0, Math.min(1, py));

  return {
    rotateX: (0.5 - clampedY) * (maxTilt * 2),
    rotateY: (clampedX - 0.5) * (maxTilt * 2),
    glareX: clampedX * 100,
    glareY: clampedY * 100,
  };
}

/**
 * Lightweight SVG path-draw helper replacing paid DrawSVGPlugin.
 */
export function prepareSvgPathDraw(path: SVGGeometryElement): number {
  const length = path.getTotalLength();
  path.style.strokeDasharray = `${length}`;
  path.style.strokeDashoffset = `${length}`;
  return length;
}

export function setSvgPathDrawProgress(
  path: SVGGeometryElement,
  totalLength: number,
  progress: number
): void {
  const clamped = Math.max(0, Math.min(1, progress));
  path.style.strokeDashoffset = `${totalLength * (1 - clamped)}`;
}

/**
 * Odometer token splitter: splits numeric/price strings into vertical-rolling digit columns.
 */
export interface OdometerToken {
  id: string;
  char: string;
  isDigit: boolean;
  digit: number;
}

export function splitOdometerTokens(formattedValue: string): OdometerToken[] {
  return Array.from(formattedValue).map((char, idx) => {
    const isDigit = char >= '0' && char <= '9';
    return {
      id: `odo-${idx}`,
      char,
      isDigit,
      digit: isDigit ? Number.parseInt(char, 10) : 0,
    };
  });
}

/**
 * Per-character 3D rotateX flip transition helper.
 */
export function getFlipCharTransition(index: number, stagger = 0.03): Transition {
  return {
    duration: 0.55,
    delay: index * stagger,
    ease: MOTION_EASINGS.editorial,
  };
}

/**
 * Canvas trail point helper (max ~20 points, auto-fading).
 */
export interface TrailPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  rotation: number;
  shape: TrailShape;
}

export function createTrailPoint(
  x: number,
  y: number,
  shape: TrailShape,
  seedIndex: number
): TrailPoint {
  const angle = ((seedIndex * 47) % 360) * (Math.PI / 180);
  return {
    x,
    y,
    vx: Math.cos(angle) * 0.45,
    vy: Math.sin(angle) * 0.45 - 0.25,
    life: 1,
    maxLife: 1,
    size: 3 + (seedIndex % 3),
    rotation: (seedIndex * 29) % 360,
    shape,
  };
}

export function stepTrailPoints(points: TrailPoint[], dtSeconds: number): TrailPoint[] {
  const decay = dtSeconds * 2.1;
  const next: TrailPoint[] = [];
  for (const pt of points) {
    const life = pt.life - decay;
    if (life <= 0) continue;
    next.push({
      ...pt,
      x: pt.x + pt.vx,
      y: pt.y + pt.vy,
      life,
    });
  }
  return next.slice(-20);
}

/**
 * Shared single ticker for custom visual loops (particles, cursor trail, etc.)
 * driven exclusively by gsap.ticker (1 rAF driver for the whole app).
 * Automatically pauses when document is hidden or when zero subscribers remain.
 */
import { ensureGsapRegistered } from '@/lib/gsap';

type TickSubscriber = (now: number, dtSeconds: number) => void;

const tickSubscribers = new Set<TickSubscriber>();
let gsapTickBound = false;
let sharedLastTime = 0;

function onGsapTick(_time: number, deltaMs: number) {
  if (typeof document !== 'undefined' && document.hidden) return;
  if (tickSubscribers.size === 0) return;

  const now = performance.now();
  const dt = Math.min(0.05, Math.max(0.001, (deltaMs || 16) / 1000));
  sharedLastTime = now;
  tickSubscribers.forEach((fn) => fn(now, dt));
}

export function subscribeSharedTick(fn: TickSubscriber): () => void {
  tickSubscribers.add(fn);
  if (typeof window !== 'undefined' && !gsapTickBound) {
    const gsap = ensureGsapRegistered();
    sharedLastTime = performance.now();
    gsap.ticker.add(onGsapTick);
    gsapTickBound = true;
  }

  return () => {
    tickSubscribers.delete(fn);
    if (tickSubscribers.size === 0 && gsapTickBound && typeof window !== 'undefined') {
      const gsap = ensureGsapRegistered();
      gsap.ticker.remove(onGsapTick);
      gsapTickBound = false;
    }
  };
}

export function getSharedLastTickMs(): number {
  return sharedLastTime;
}
