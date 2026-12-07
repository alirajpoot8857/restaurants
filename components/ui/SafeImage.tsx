'use client';

import React, { useMemo, useState } from 'react';
import Image, { ImageProps } from 'next/image';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { resolveThemePalette } from '@/lib/theme-vars';
import { useThemeMode } from '@/components/providers/ThemeProvider';

function buildFallbackSvg(bg: string, surface: string, accent: string, ink: string): string {
  return (
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" fill="none">
        <rect width="800" height="600" fill="${bg}"/>
        <circle cx="400" cy="300" r="140" stroke="${accent}" stroke-width="4" stroke-dasharray="10 8"/>
        <circle cx="400" cy="300" r="90" fill="${surface}"/>
        <path d="M355 300C365 270 435 270 445 300" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="400" cy="315" r="8" fill="${accent}"/>
      </svg>`
    )
  );
}

interface SafeImageProps extends Omit<ImageProps, 'src' | 'alt'> {
  src: string;
  alt: string;
  decorative?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  priority,
  quality = 74,
  decorative = false,
  ...rest
}: SafeImageProps) {
  const { mode } = useThemeMode();
  const palette = useMemo(() => resolveThemePalette(mode), [mode]);
  const fallbackUri = useMemo(
    () => buildFallbackSvg(palette.background, palette.surface, palette.accent, palette.text),
    [palette]
  );
  const [errored, setErrored] = useState(false);

  return (
    <Image
      {...rest}
      src={errored || !src ? fallbackUri : src}
      alt={alt}
      priority={priority}
      quality={quality}
      loading={priority ? undefined : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : decorative ? 'low' : undefined}
      placeholder="blur"
      blurDataURL={RESTAURANT_CONFIG.performance.blurPlaceholder}
      className={className}
      onError={() => {
        if (!errored) {
          setErrored(true);
        }
      }}
    />
  );
}

