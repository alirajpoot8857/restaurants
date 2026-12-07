import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Caveat, Fraunces, Oswald, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { buildThemeCssVariables, resolveActivePreset } from '@/lib/theme-vars';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { MotionConfigProvider } from '@/components/providers/MotionConfigProvider';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { RestaurantJsonLd } from '@/components/ui/RestaurantJsonLd';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-fraunces',
  display: 'swap',
  adjustFontFallback: true,
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
  adjustFontFallback: true,
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-caveat',
  display: 'swap',
  preload: false,
  adjustFontFallback: true,
});

const oswald = Oswald({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-oswald',
  display: 'swap',
  preload: false,
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: RESTAURANT_CONFIG.seo.title,
  description: RESTAURANT_CONFIG.seo.description,
  keywords: RESTAURANT_CONFIG.seo.keywords,
  metadataBase: new URL(RESTAURANT_CONFIG.seo.canonicalUrl),
  icons: {
    icon: '/icon.svg',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: RESTAURANT_CONFIG.seo.title,
    description: RESTAURANT_CONFIG.seo.description,
    url: RESTAURANT_CONFIG.seo.canonicalUrl,
    siteName: RESTAURANT_CONFIG.name,
    type: 'website',
    images: [
      {
        url: RESTAURANT_CONFIG.seo.ogImage,
        width: 1200,
        height: 630,
        alt: RESTAURANT_CONFIG.name,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: RESTAURANT_CONFIG.seo.title,
    description: RESTAURANT_CONFIG.seo.description,
    images: [RESTAURANT_CONFIG.seo.ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: RESTAURANT_CONFIG.seo.themeColor,
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const defaultMode =
    RESTAURANT_CONFIG.themeMode === 'dark'
      ? 'dark'
      : RESTAURANT_CONFIG.themeMode === 'light'
      ? 'light'
      : resolveActivePreset().defaultMode;

  const initialCssVars = buildThemeCssVariables(defaultMode);

  return (
    <html
      lang={RESTAURANT_CONFIG.language === 'Urdu' ? 'ur' : 'en'}
      dir={RESTAURANT_CONFIG.dir}
      data-theme={defaultMode}
      data-quality="L3"
      style={initialCssVars as React.CSSProperties}
      className={`${fraunces.variable} ${jakarta.variable} ${caveat.variable} ${oswald.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-button focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          Skip to content
        </a>
        <RestaurantJsonLd />
        <ThemeProvider>
          <MotionConfigProvider>
            <SmoothScrollProvider>{children}</SmoothScrollProvider>
          </MotionConfigProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
