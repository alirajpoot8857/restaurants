export type CuisineKey =
  | 'italian-trattoria'
  | 'desi-royal'
  | 'bbq-grill'
  | 'seafood-coastal'
  | 'cafe-bakery'
  | 'modern-fine-dining';

export type DividerStyle = 'waves' | 'scallops' | 'zigzag' | 'torn';
export type LoaderRevealStyle = 'curtains' | 'circle' | 'shutter' | 'diagonal';
export type SignatureTransitionStyle = 'circle' | 'blinds' | 'diagonal' | 'scallop';
export type ParticleStyle = 'steam' | 'spices' | 'embers' | 'bubbles' | 'flour' | 'leaves';
export type TrailShape = 'crumb' | 'spark' | 'drop' | 'petal';
export type DoodleSetKey = 'italian' | 'royal' | 'flame' | 'coastal' | 'bakery' | 'minimal';
export type GrainStyle = 'paper' | 'noise' | 'linen' | 'none';

export interface ThemePalette {
  primary: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  accent: string;
  onAccent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
}

export interface ThemePreset {
  key: CuisineKey;
  label: string;
  defaultMode: 'light' | 'dark';
  light: ThemePalette;
  dark: ThemePalette;
  fonts: {
    displayVar: string;
    bodyVar: string;
    scriptVar: string;
    displayUppercase?: boolean;
    displayWeight: string;
  };
  radius: {
    card: string;
    button: string;
    pill: string;
  };
  grain: GrainStyle;
  divider: DividerStyle;
  loaderReveal: LoaderRevealStyle;
  signatureTransition: SignatureTransitionStyle;
  particles: ParticleStyle;
  trailShape: TrailShape;
  doodleSet: DoodleSetKey;
  motionSpeed: number;
  loaderTone: string;
  defaultLoaderMessages: string[];
  defaultCompletionWord: string;
}

export const THEME_PRESETS: Record<CuisineKey, ThemePreset> = {
  'italian-trattoria': {
    key: 'italian-trattoria',
    label: 'Italian Trattoria',
    defaultMode: 'light',
    light: {
      primary: '#B93E26',
      onPrimary: '#FFFFFF',
      secondary: '#3F5234',
      onSecondary: '#FFFFFF',
      accent: '#D98A2B',
      onAccent: '#1D120B',
      background: '#FAF5EC',
      surface: '#F1E7D6',
      text: '#241712',
      textMuted: '#5D483E',
      border: '#DCCEB8',
    },
    dark: {
      primary: '#D9583E',
      onPrimary: '#FFFFFF',
      secondary: '#5C784C',
      onSecondary: '#FFFFFF',
      accent: '#E8A84C',
      onAccent: '#1A110B',
      background: '#18110D',
      surface: '#241913',
      text: '#FAF5EC',
      textMuted: '#C9B8A5',
      border: '#3C2B21',
    },
    fonts: {
      displayVar: 'var(--font-fraunces)',
      bodyVar: 'var(--font-jakarta)',
      scriptVar: 'var(--font-caveat)',
      displayUppercase: false,
      displayWeight: '700',
    },
    radius: {
      card: '1.25rem',
      button: '9999px',
      pill: '9999px',
    },
    grain: 'paper',
    divider: 'scallops',
    loaderReveal: 'curtains',
    signatureTransition: 'scallop',
    particles: 'steam',
    trailShape: 'crumb',
    doodleSet: 'italian',
    motionSpeed: 1,
    loaderTone: 'warm playful rustic',
    defaultLoaderMessages: [
      'Hand-rolling the pici pasta...',
      'Stoking the oak-fired brick oven...',
      'Tearing fresh sweet basil leaves...',
      'Pouring a splash of Sangiovese...',
    ],
    defaultCompletionWord: 'Mangiamo!',
  },
  'desi-royal': {
    key: 'desi-royal',
    label: 'Desi Royal',
    defaultMode: 'light',
    light: {
      primary: '#6E1428',
      onPrimary: '#FFFFFF',
      secondary: '#0E5A47',
      onSecondary: '#FFFFFF',
      accent: '#D4891C',
      onAccent: '#1F0C05',
      background: '#FBF5EA',
      surface: '#F2E5CF',
      text: '#280D14',
      textMuted: '#633B45',
      border: '#DEC9AA',
    },
    dark: {
      primary: '#9C243D',
      onPrimary: '#FFFFFF',
      secondary: '#17755E',
      onSecondary: '#FFFFFF',
      accent: '#E8A435',
      onAccent: '#1C090C',
      background: '#1C090E',
      surface: '#2A1017',
      text: '#FBF5EA',
      textMuted: '#D6BEB2',
      border: '#4A1F2A',
    },
    fonts: {
      displayVar: 'var(--font-fraunces)',
      bodyVar: 'var(--font-jakarta)',
      scriptVar: 'var(--font-caveat)',
      displayUppercase: false,
      displayWeight: '700',
    },
    radius: {
      card: '1.5rem',
      button: '0.875rem',
      pill: '9999px',
    },
    grain: 'linen',
    divider: 'scallops',
    loaderReveal: 'circle',
    signatureTransition: 'circle',
    particles: 'spices',
    trailShape: 'petal',
    doodleSet: 'royal',
    motionSpeed: 1.05,
    loaderTone: 'regal aromatic festive',
    defaultLoaderMessages: [
      'Infusing warm milk with Kashmiri saffron...',
      'Sealing the handi with golden dough...',
      'Roasting cardamom and whole star anise...',
      'Brushing naan straight from the tandoor...',
    ],
    defaultCompletionWord: 'Bismillah!',
  },
  'bbq-grill': {
    key: 'bbq-grill',
    label: 'BBQ & Grill',
    defaultMode: 'dark',
    light: {
      primary: '#C2380C',
      onPrimary: '#FFFFFF',
      secondary: '#362F29',
      onSecondary: '#FFFFFF',
      accent: '#D97706',
      onAccent: '#14100C',
      background: '#F6F1EB',
      surface: '#EAE0D5',
      text: '#161310',
      textMuted: '#584E45',
      border: '#D3C6B7',
    },
    dark: {
      primary: '#D44112',
      onPrimary: '#FFFFFF',
      secondary: '#332C26',
      onSecondary: '#F5EFEA',
      accent: '#F59E0B',
      onAccent: '#14100C',
      background: '#12100E',
      surface: '#1E1A17',
      text: '#F5EFEA',
      textMuted: '#B8AEA4',
      border: '#352E28',
    },
    fonts: {
      displayVar: 'var(--font-oswald)',
      bodyVar: 'var(--font-jakarta)',
      scriptVar: 'var(--font-caveat)',
      displayUppercase: true,
      displayWeight: '700',
    },
    radius: {
      card: '0.75rem',
      button: '0.375rem',
      pill: '0.375rem',
    },
    grain: 'noise',
    divider: 'zigzag',
    loaderReveal: 'diagonal',
    signatureTransition: 'diagonal',
    particles: 'embers',
    trailShape: 'spark',
    doodleSet: 'flame',
    motionSpeed: 0.9,
    loaderTone: 'bold smoky fiery',
    defaultLoaderMessages: [
      'Stacking seasoned hickory & white oak...',
      'Checking the 14-hour brisket bark...',
      'Basting ribs with espresso-bourbon glaze...',
      'Waking the cast-iron sear grates...',
    ],
    defaultCompletionWord: 'Dig In!',
  },
  'seafood-coastal': {
    key: 'seafood-coastal',
    label: 'Seafood Coastal',
    defaultMode: 'light',
    light: {
      primary: '#145369',
      onPrimary: '#FFFFFF',
      secondary: '#27756B',
      onSecondary: '#FFFFFF',
      accent: '#D64C33',
      onAccent: '#FFFFFF',
      background: '#F5F2EB',
      surface: '#E7E2D7',
      text: '#0D2935',
      textMuted: '#44616E',
      border: '#CDD7DA',
    },
    dark: {
      primary: '#237896',
      onPrimary: '#FFFFFF',
      secondary: '#36968A',
      onSecondary: '#FFFFFF',
      accent: '#F06449',
      onAccent: '#131618',
      background: '#091D25',
      surface: '#102A35',
      text: '#F2F7F8',
      textMuted: '#A2BEC8',
      border: '#1D3F4D',
    },
    fonts: {
      displayVar: 'var(--font-fraunces)',
      bodyVar: 'var(--font-jakarta)',
      scriptVar: 'var(--font-caveat)',
      displayUppercase: false,
      displayWeight: '600',
    },
    radius: {
      card: '1.5rem',
      button: '9999px',
      pill: '9999px',
    },
    grain: 'paper',
    divider: 'waves',
    loaderReveal: 'circle',
    signatureTransition: 'circle',
    particles: 'bubbles',
    trailShape: 'drop',
    doodleSet: 'coastal',
    motionSpeed: 1.05,
    loaderTone: 'breezy crisp salty',
    defaultLoaderMessages: [
      'Unpacking the dawn harbor catch...',
      'Shucking oysters over crushed ice...',
      'Whisking Amalfi lemon into brown butter...',
      'Chilling crisp coastal whites...',
    ],
    defaultCompletionWord: 'Fresh Catch!',
  },
  'cafe-bakery': {
    key: 'cafe-bakery',
    label: 'Café & Bakery',
    defaultMode: 'light',
    light: {
      primary: '#B54457',
      onPrimary: '#FFFFFF',
      secondary: '#59382C',
      onSecondary: '#FFFFFF',
      accent: '#E3A432',
      onAccent: '#2B1810',
      background: '#FFF8F2',
      surface: '#F8EAD9',
      text: '#361E16',
      textMuted: '#6D4D42',
      border: '#E9D2BF',
    },
    dark: {
      primary: '#D45D71',
      onPrimary: '#FFFFFF',
      secondary: '#875947',
      onSecondary: '#FFFFFF',
      accent: '#F0B94E',
      onAccent: '#22130D',
      background: '#22130E',
      surface: '#301C15',
      text: '#FFF8F2',
      textMuted: '#D4B8AB',
      border: '#4A2E24',
    },
    fonts: {
      displayVar: 'var(--font-fraunces)',
      bodyVar: 'var(--font-jakarta)',
      scriptVar: 'var(--font-caveat)',
      displayUppercase: false,
      displayWeight: '700',
    },
    radius: {
      card: '1.75rem',
      button: '9999px',
      pill: '9999px',
    },
    grain: 'paper',
    divider: 'scallops',
    loaderReveal: 'curtains',
    signatureTransition: 'scallop',
    particles: 'flour',
    trailShape: 'crumb',
    doodleSet: 'bakery',
    motionSpeed: 0.95,
    loaderTone: 'sweet buttery cozy',
    defaultLoaderMessages: [
      'Dusting the marble bench with flour...',
      'Laminating 27 layers of Normandy butter...',
      'Pulling a velvety double espresso...',
      'Glazing warm brioche buns...',
    ],
    defaultCompletionWord: 'Fresh Baked!',
  },
  'modern-fine-dining': {
    key: 'modern-fine-dining',
    label: 'Modern Fine Dining',
    defaultMode: 'dark',
    light: {
      primary: '#8C6B28',
      onPrimary: '#FFFFFF',
      secondary: '#26262B',
      onSecondary: '#FFFFFF',
      accent: '#B8913D',
      onAccent: '#12110E',
      background: '#F7F4EE',
      surface: '#ECE6DC',
      text: '#111113',
      textMuted: '#59554D',
      border: '#D8D0C2',
    },
    dark: {
      primary: '#C6A052',
      onPrimary: '#0A0A0C',
      secondary: '#212127',
      onSecondary: '#F4F0E8',
      accent: '#DFC07B',
      onAccent: '#0A0A0C',
      background: '#0A0A0C',
      surface: '#141418',
      text: '#F4F0E8',
      textMuted: '#AAA396',
      border: '#2B2A2E',
    },
    fonts: {
      displayVar: 'var(--font-fraunces)',
      bodyVar: 'var(--font-jakarta)',
      scriptVar: 'var(--font-caveat)',
      displayUppercase: false,
      displayWeight: '500',
    },
    radius: {
      card: '0.5rem',
      button: '0.25rem',
      pill: '9999px',
    },
    grain: 'noise',
    divider: 'torn',
    loaderReveal: 'shutter',
    signatureTransition: 'blinds',
    particles: 'leaves',
    trailShape: 'petal',
    doodleSet: 'minimal',
    motionSpeed: 1.25,
    loaderTone: 'poised minimalist refined',
    defaultLoaderMessages: [
      'Curating tonight’s tasting progression...',
      'Tempering aged balsamic reduction...',
      'Polishing hand-blown crystal stemware...',
      'Plating with tweezers & calm precision...',
    ],
    defaultCompletionWord: 'Welcome.',
  },
};
