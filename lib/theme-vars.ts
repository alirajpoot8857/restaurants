import { RESTAURANT_CONFIG } from '@/config/restaurant.config';
import { THEME_PRESETS, ThemePalette, ThemePreset } from '@/config/themes';

export function hexToRgbTriplet(hex: string): string {
  const cleaned = hex.replace('#', '').trim();
  const normalized =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  const num = Number.parseInt(normalized, 16);
  if (Number.isNaN(num)) return '185 62 38';
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r} ${g} ${b}`;
}

export function resolveActivePreset(): ThemePreset {
  return THEME_PRESETS[RESTAURANT_CONFIG.cuisine] ?? THEME_PRESETS['italian-trattoria'];
}

export function resolveThemePalette(mode: 'light' | 'dark'): ThemePalette {
  const preset = resolveActivePreset();
  const base = mode === 'dark' ? preset.dark : preset.light;
  const overrides =
    mode === 'dark'
      ? RESTAURANT_CONFIG.themeOverrides?.dark
      : RESTAURANT_CONFIG.themeOverrides?.light;

  return {
    ...base,
    ...overrides,
  };
}

export function buildThemeCssVariables(mode: 'light' | 'dark'): Record<string, string> {
  const preset = resolveActivePreset();
  const palette = resolveThemePalette(mode);

  return {
    '--rgb-primary': hexToRgbTriplet(palette.primary),
    '--rgb-on-primary': hexToRgbTriplet(palette.onPrimary),
    '--rgb-secondary': hexToRgbTriplet(palette.secondary),
    '--rgb-on-secondary': hexToRgbTriplet(palette.onSecondary),
    '--rgb-accent': hexToRgbTriplet(palette.accent),
    '--rgb-on-accent': hexToRgbTriplet(palette.onAccent),
    '--rgb-bg': hexToRgbTriplet(palette.background),
    '--rgb-surface': hexToRgbTriplet(palette.surface),
    '--rgb-text': hexToRgbTriplet(palette.text),
    '--rgb-text-muted': hexToRgbTriplet(palette.textMuted),
    '--rgb-border': hexToRgbTriplet(palette.border),
    '--color-primary': palette.primary,
    '--color-on-primary': palette.onPrimary,
    '--color-secondary': palette.secondary,
    '--color-on-secondary': palette.onSecondary,
    '--color-accent': palette.accent,
    '--color-on-accent': palette.onAccent,
    '--color-bg': palette.background,
    '--color-surface': palette.surface,
    '--color-text': palette.text,
    '--color-text-muted': palette.textMuted,
    '--color-border': palette.border,
    '--theme-font-display': preset.fonts.displayVar,
    '--theme-font-body': preset.fonts.bodyVar,
    '--theme-font-script': preset.fonts.scriptVar,
    '--radius-card': preset.radius.card,
    '--radius-button': preset.radius.button,
    '--radius-pill': preset.radius.pill,
  };
}

export function resolveThemeFeatures() {
  const preset = resolveActivePreset();
  const overrides = RESTAURANT_CONFIG.themeOverrides;
  return {
    preset,
    divider: overrides?.divider ?? preset.divider,
    loaderReveal: overrides?.loaderReveal ?? preset.loaderReveal,
    signatureTransition: overrides?.signatureTransition ?? preset.signatureTransition,
    particles: overrides?.particles ?? preset.particles,
    trailShape: preset.trailShape,
    doodleSet: overrides?.doodleSet ?? preset.doodleSet,
    grain: overrides?.grain ?? preset.grain,
  };
}
