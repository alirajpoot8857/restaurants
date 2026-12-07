'use client';

import React, { useState } from 'react';
import { m } from 'framer-motion';
import { Dices, Sparkles } from 'lucide-react';
import { RESTAURANT_CONFIG, RouletteDish } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { SafeImage } from '@/components/ui/SafeImage';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { ConfettiBurst } from '@/components/ui/ConfettiBurst';
import { OdometerNumber } from '@/components/ui/OdometerNumber';
import { MOTION_EASINGS } from '@/lib/motion';

export const PlateRoulette = React.memo(function PlateRoulette() {
  const tier = useMotionTierContext();
  const { nameWall, currencySymbol } = RESTAURANT_CONFIG;
  const pool = nameWall.roulettePool;

  const [spinning, setSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [winner, setWinner] = useState<RouletteDish | null>(null);
  const [burst, setBurst] = useState(false);

  if (pool.length === 0) return null;

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setBurst(false);

    const pickedIdx = Math.floor(Math.random() * pool.length);
    const chosen = pool[pickedIdx] ?? pool[0];

    if (tier === 'reduced') {
      setWinner(chosen);
      setSpinning(false);
      return;
    }

    const sliceAngle = 360 / pool.length;
    const extraTurns = 1080;
    const nextAngle = rotationDeg + extraTurns + pickedIdx * sliceAngle;
    setRotationDeg(nextAngle);

    window.setTimeout(() => {
      setWinner(chosen);
      setSpinning(false);
      setBurst(true);
    }, 1400);
  };

  return (
    <div className="mx-auto mt-12 max-w-4xl px-4">
      <div className="relative rounded-card border border-borderc bg-surface p-6 sm:p-8 shadow-editorial">
        <ConfettiBurst active={burst} onComplete={() => setBurst(false)} />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="relative flex h-56 w-56 items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute -top-2 z-20 h-5 w-4 bg-primary [clip-path:polygon(50%_100%,0_0,100%_0)]"
              />

              <div
                className="relative h-52 w-52 rounded-full border-4 border-primary bg-bg shadow-inner flex items-center justify-center overflow-hidden"
                style={{
                  transform: `rotate(${rotationDeg}deg)`,
                  transition: spinning
                    ? 'transform 1.35s cubic-bezier(0.16, 1, 0.3, 1)'
                    : 'none',
                }}
              >
                {pool.map((dish, idx) => {
                  const angle = (360 / pool.length) * idx;
                  return (
                    <div
                      key={dish.id}
                      className="absolute inset-0 flex items-start justify-center pt-3"
                      style={{ transform: `rotate(${angle}deg)` }}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-ink max-w-[74px] truncate text-center">
                        {dish.name.split(' ')[0]}
                      </span>
                    </div>
                  );
                })}
                <div className="z-10 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-md">
                  <Sparkles className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 space-y-4 text-center md:text-start">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              {nameWall.rouletteTitle}
            </h3>
            <p className="text-sm text-ink-muted">{nameWall.rouletteSubtitle}</p>

            {winner && (
              <m.div
                key={winner.id}
                initial={tier === 'reduced' ? false : { scale: 0.88, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: MOTION_EASINGS.editorial }}
                className="flex items-center gap-4 rounded-xl border border-borderc bg-bg p-3 text-start shadow-sm"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                  <SafeImage
                    src={winner.image}
                    alt={winner.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] uppercase tracking-widest text-accent font-semibold">
                    {winner.category}
                  </p>
                  <p className="font-display text-lg font-bold text-ink truncate">
                    {winner.name}
                  </p>
                  <p className="text-xs text-ink-muted truncate">{winner.note}</p>
                </div>
                <div className="font-display text-lg font-bold text-primary shrink-0">
                  {currencySymbol}
                  <OdometerNumber value={winner.price} />
                </div>
              </m.div>
            )}

            <div>
              <MagneticButton
                onClick={handleSpin}
                disabled={spinning}
                className="rounded-button bg-primary px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:brightness-110 disabled:opacity-60"
              >
                <Dices className="h-4 w-4" />
                <span>{spinning ? 'Spinning...' : nameWall.rouletteButton}</span>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
