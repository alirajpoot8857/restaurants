'use client';

import React, { useEffect, useState } from 'react';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { useMotionTierContext } from '@/components/providers/MotionConfigProvider';
import { useQuality } from '@/hooks/useQuality';
import { resolveThemeFeatures } from '@/lib/theme-vars';

let cachedNoiseDataUrl: string | null = null;

function generateTileableNoise(): string {
  if (cachedNoiseDataUrl) return cachedNoiseDataUrl;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const px = i / 4;
    const v = ((px * 9301 + 49297) % 233280) / 233280;
    const shade = Math.floor(v * 255);
    data[i] = shade;
    data[i + 1] = shade;
    data[i + 2] = shade;
    data[i + 3] = 28;
  }
  ctx.putImageData(imgData, 0, 0);
  cachedNoiseDataUrl = canvas.toDataURL('image/png');
  return cachedNoiseDataUrl;
}

/**
 * GPU-friendly pre-blurred radial-gradient ambient blobs (no live filter: blur)
 * driven by global --mnx / --mny CSS vars, plus a tiny pre-rendered 64x64 noise tile.
 */
export function GrainOverlay() {
  const tier = useMotionTierContext();
  const quality = useQuality();
  const { grain } = resolveThemeFeatures();
  const [noiseUrl, setNoiseUrl] = useState<string>('');

  useEffect(() => {
    if (!RESTAURANT_CONFIG.features.grain || grain === 'none' || tier === 'reduced') return;
    setNoiseUrl(generateTileableNoise());
  }, [grain, tier]);

  if (!RESTAURANT_CONFIG.features.grain || grain === 'none' || tier === 'reduced') {
    return null;
  }

  const showBlobs = tier === 'full' && (quality === 'L3' || quality === 'L2');

  return (
    <>
      {showBlobs && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[38] overflow-hidden opacity-45"
        >
          <div
            className="ambient-blob-a absolute -top-40 -left-40 h-[36rem] w-[36rem] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgb(var(--rgb-primary) / 0.18) 0%, rgb(var(--rgb-primary) / 0) 70%)',
              transform: 'translate3d(calc(var(--mnx, 0) * 44px), calc(var(--mny, 0) * 44px), 0)',
            }}
          />
          <div
            className="ambient-blob-b absolute top-1/2 -right-44 h-[34rem] w-[34rem] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgb(var(--rgb-accent) / 0.16) 0%, rgb(var(--rgb-accent) / 0) 70%)',
              transform: 'translate3d(calc(var(--mnx, 0) * -44px), calc(var(--mny, 0) * 44px), 0)',
            }}
          />
        </div>
      )}

      {noiseUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[41] opacity-[0.35]"
          style={{
            backgroundImage: `url(${noiseUrl})`,
            backgroundRepeat: 'repeat',
            backgroundSize: grain === 'linen' ? '48px 48px' : '64px 64px',
          }}
        />
      )}
    </>
  );
}

