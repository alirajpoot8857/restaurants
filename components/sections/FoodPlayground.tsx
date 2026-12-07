'use client';

import React, { useRef, useState } from 'react';
import { m } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { SafeImage } from '@/components/ui/SafeImage';

export const FoodPlayground = React.memo(function FoodPlayground() {
  const tier = useMotionTierContext();
  const { gallery } = RESTAURANT_CONFIG;
  const playgroundZoneRef = useRef<HTMLDivElement>(null);

  const [playgroundKey, setPlaygroundKey] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [droppedId, setDroppedId] = useState<string | null>(null);
  const [nudgeOffsets, setNudgeOffsets] = useState<Record<string, { x: number; y: number }>>({});

  if (gallery.playgroundCutouts.length === 0) return null;

  const handleReset = () => {
    setShaking(true);
    window.setTimeout(() => {
      setShaking(false);
      setNudgeOffsets({});
      setPlaygroundKey((k) => k + 1);
    }, 360);
  };

  const handleDragEnd = (id: string, idx: number) => {
    setDroppedId(id);
    window.setTimeout(() => setDroppedId(null), 320);

    if (tier !== 'full') return;
    const next: Record<string, { x: number; y: number }> = {};
    gallery.playgroundCutouts.forEach((other, oIdx) => {
      if (other.id !== id) {
        const dir = oIdx < idx ? -1 : 1;
        next[other.id] = { x: dir * 14, y: (oIdx % 2 === 0 ? -1 : 1) * 8 };
      }
    });
    setNudgeOffsets(next);
  };

  return (
    <div className="mt-16 rounded-card border-2 border-dashed border-borderc bg-bg p-6 sm:p-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary">
            {gallery.playgroundTitle}
          </h3>
          <p className="font-script text-xl sm:text-2xl text-ink-muted">
            {gallery.playgroundHint}
          </p>
        </div>
        {tier === 'full' && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 self-start rounded-pill border border-borderc bg-surface px-4 py-2 text-xs font-semibold hover:bg-primary hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <RotateCcw className={`h-3.5 w-3.5 ${shaking ? 'animate-spin' : ''}`} />
            <span>Shake to Reset</span>
          </button>
        )}
      </div>

      <m.div
        key={playgroundKey}
        ref={playgroundZoneRef}
        animate={shaking ? { x: [-8, 8, -6, 6, 0], rotate: [-1, 1, -0.5, 0] } : { x: 0, rotate: 0 }}
        transition={{ duration: 0.35 }}
        className="relative min-h-[280px] sm:min-h-[320px] flex flex-wrap items-center justify-center gap-5 overflow-hidden rounded-xl bg-surface/60 p-6"
      >
        {gallery.playgroundCutouts.map((cutout, idx) => {
          const isDraggable = tier === 'full';
          const nudge = nudgeOffsets[cutout.id] ?? { x: 0, y: 0 };
          const justDropped = droppedId === cutout.id;

          return (
            <m.div
              key={cutout.id}
              data-cursor={isDraggable ? 'drag' : undefined}
              drag={isDraggable}
              dragConstraints={playgroundZoneRef}
              dragElastic={0.25}
              dragTransition={{ bounceStiffness: 240, bounceDamping: 18 }}
              onDragEnd={() => handleDragEnd(cutout.id, idx)}
              whileDrag={{ scale: 1.08, rotate: 0, zIndex: 20 }}
              whileHover={
                tier !== 'reduced'
                  ? { scale: 1.05, rotate: cutout.initialRotate * 0.4 }
                  : undefined
              }
              animate={{
                x: nudge.x,
                y: nudge.y,
                scaleY: justDropped ? [0.86, 1.06, 1] : 1,
                scaleX: justDropped ? [1.12, 0.96, 1] : 1,
                rotate: cutout.initialRotate,
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className={`perf-card w-36 sm:w-44 rounded-card border border-borderc bg-bg p-2 shadow-editorial select-none ${
                isDraggable ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
            >
              <div className="relative h-28 sm:h-32 w-full overflow-hidden rounded-lg pointer-events-none">
                <SafeImage
                  src={cutout.image}
                  alt={cutout.label}
                  fill
                  sizes="180px"
                  decorative
                  className="object-cover"
                />
              </div>
              <p className="mt-1.5 text-center font-script text-lg text-ink">
                {cutout.label}
              </p>
            </m.div>
          );
        })}
      </m.div>
    </div>
  );
});
