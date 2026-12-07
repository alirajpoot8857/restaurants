import {
  CuisineKey,
  DividerStyle,
  DoodleSetKey,
  GrainStyle,
  LoaderRevealStyle,
  ParticleStyle,
  SignatureTransitionStyle,
  ThemePalette,
} from './themes';

export type DietaryTag = 'veg' | 'spicy' | 'halal' | 'gf';
export type AnimationIntensity = 'balanced' | 'max';

export interface OpeningDay {
  dayIndex: number; // 0 = Sunday .. 6 = Saturday
  day: string;
  shortDay: string;
  open: string;
  close: string;
  closed?: boolean;
}

export interface DishItem {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  currency: string;
  image: string;
  tags: DietaryTag[];
  spiceLevel: 0 | 1 | 2 | 3 | 4 | 5;
  prepTime: string;
  note: string;
}

export interface MenuCategory {
  id: string;
  label: string;
  subtitle: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  tags: DietaryTag[];
  featured?: boolean;
}

export interface RouletteDish {
  id: string;
  name: string;
  category: string;
  price: number;
  note: string;
  image: string;
}

export interface CraftStep {
  step: number;
  title: string;
  description: string;
  ingredientKey: 'flour' | 'tomato' | 'cheese' | 'herb' | 'flame';
  colorToken: 'surface' | 'primary' | 'bg' | 'secondary' | 'accent';
}

export interface GalleryItem {
  id: string;
  image: string;
  alt: string;
  caption: string;
  aspect: 'tall' | 'square' | 'wide';
}

export interface PlaygroundCutout {
  id: string;
  label: string;
  image: string;
  initialX: number;
  initialY: number;
  initialRotate: number;
}

export interface ReviewItem {
  id: string;
  author: string;
  role: string;
  rating: number;
  quote: string;
  avatar: string;
  dishOrdered: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface AmenityItem {
  id: string;
  iconKey: 'parking' | 'delivery' | 'halal' | 'kids' | 'wifi' | 'terrace' | 'wine' | 'accessible';
  label: string;
  detail: string;
}

export interface RestaurantConfig {
  name: string;
  shortName: string;
  pronunciation: string;
  partOfSpeech: string;
  tagline: string;
  cuisine: CuisineKey;
  cuisineLabel: string;
  vibe: [string, string, string];
  language: string;
  dir: 'ltr' | 'rtl';
  themeMode: 'light' | 'dark' | 'mixed';
  allowThemeToggle: boolean;
  currencySymbol: string;
  animationSettings: {
    intensity: AnimationIntensity;
  };
  performance: {
    governor: boolean;
    blurPlaceholder: string;
  };
  themeOverrides?: {
    light?: Partial<ThemePalette>;
    dark?: Partial<ThemePalette>;
    divider?: DividerStyle;
    loaderReveal?: LoaderRevealStyle;
    signatureTransition?: SignatureTransitionStyle;
    particles?: ParticleStyle;
    doodleSet?: DoodleSetKey;
    grain?: GrainStyle;
  };
  seo: {
    title: string;
    description: string;
    canonicalUrl: string;
    keywords: string[];
    ogImage: string;
    themeColor: string;
    priceRange: string;
  };
  location: {
    city: string;
    country: string;
    timezone: string;
    address: string;
    postalCode: string;
    coordinates: { lat: number; lng: number };
    googleMapsUrl: string;
    neighborhoodNote: string;
  };
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    instagram: string;
    facebook: string;
  };
  hours: OpeningDay[];
  uiLabels: {
    openNow: string;
    closedNow: string;
    closesSoon: string;
    opensAt: string;
    skipLoader: string;
    viewLabel: string;
    dragLabel: string;
    reserveCta: string;
    menuCta: string;
    backToTop: string;
  };
  loader: {
    messages: string[];
    completionWord: string;
    durationMs: number;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    badgeText: string;
    media: {
      type: 'image' | 'video';
      src: string;
      poster: string;
      alt: string;
    };
    floatingCutouts: Array<{
      id: string;
      src: string;
      alt: string;
      caption: string;
      speed: number;
      rotate: number;
    }>;
  };
  marquees: {
    topWords: string[];
    bottomWords: string[];
  };
  story: {
    sectionLabel: string;
    definitionPrefix: string;
    definitionText: string;
    highlightedPhrases: [string, string];
    paragraphs: string[];
    photos: Array<{
      id: string;
      src: string;
      alt: string;
      caption: string;
      rotate: number;
    }>;
    counters: Array<{
      id: string;
      value: number;
      suffix: string;
      decimals?: number;
      label: string;
    }>;
    signatureName: string;
    signatureTitle: string;
  };
  craftSteps: {
    eyebrow: string;
    title: string;
    subtitle: string;
    dishName: string;
    steps: CraftStep[];
  };
  signatureDishes: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: DishItem[];
  };
  menu: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    emptyMessage: string;
    categories: MenuCategory[];
    items: MenuItem[];
  };
  nameWall: {
    promptLine: string;
    rowOne: string[];
    rowTwo: string[];
    rouletteTitle: string;
    rouletteSubtitle: string;
    rouletteButton: string;
    roulettePool: RouletteDish[];
  };
  chefsSpecial: {
    eyebrow: string;
    badge: string;
    title: string;
    subtitle: string;
    description: string;
    price: number;
    servingNote: string;
    image: string;
    alt: string;
    highlights: string[];
    orbitLabels: [string, string, string];
  };
  gallery: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: GalleryItem[];
    playgroundTitle: string;
    playgroundHint: string;
    playgroundCutouts: PlaygroundCutout[];
  };
  reviews: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: ReviewItem[];
    marqueeQuotes: string[];
  };
  reservation: {
    eyebrow: string;
    title: string;
    subtitle: string;
    timeSlots: string[];
    minGuests: number;
    maxGuests: number;
    notesPlaceholder: string;
    successTitle: string;
    successSubtitle: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    amenities: AmenityItem[];
    items: FaqItem[];
  };
  visitUs: {
    eyebrow: string;
    title: string;
    subtitle: string;
    mapCaption: string;
  };
  footer: {
    giantWordmark: string;
    newsletterTitle: string;
    newsletterSubtitle: string;
    newsletterPlaceholder: string;
    newsletterSuccess: string;
    copyright: string;
    easterEggHint: string;
  };
  features: {
    loader: boolean;
    customCursor: boolean;
    cursorTrail: boolean;
    particles: boolean;
    grain: boolean;
    scrollProgress: boolean;
    backToTop: boolean;
    scrollPathLine: boolean;
    buttonTextRoll: boolean;
    shineSweep: boolean;
    heatShimmer: boolean;
    spotlightReveal: boolean;
    odometer: boolean;
    splitFlap: boolean;
    konamiEasterEgg: boolean;
    hero: boolean;
    marquees: boolean;
    story: boolean;
    storyMagnifier: boolean;
    craftSteps: boolean;
    signatureDishes: boolean;
    fullMenu: boolean;
    nameWall: boolean;
    plateRoulette: boolean;
    chefsSpecial: boolean;
    gallery: boolean;
    playground: boolean;
    reviews: boolean;
    reservation: boolean;
    faq: boolean;
    visitUs: boolean;
    footer: boolean;
    curtainFooter: boolean;
    floatingWhatsapp: boolean;
    mobileBottomBar: boolean;
  };
}

export const RESTAURANT_CONFIG: RestaurantConfig = {
  name: 'Osteria Brava',
  shortName: 'Brava',
  pronunciation: '/o·ste·ˈri·a ˈbra·va/',
  partOfSpeech: 'noun',
  tagline: 'Wood-fired crusts, hand-rolled pasta, and noisy Sunday tables.',
  cuisine: 'italian-trattoria',
  cuisineLabel: 'Italian Trattoria & Wood-Fired Kitchen',
  vibe: ['warm', 'playful', 'rustic'],
  language: 'English',
  dir: 'ltr',
  themeMode: 'mixed',
  allowThemeToggle: true,
  currencySymbol: 'CHF ',
  animationSettings: {
    intensity: 'max',
  },
  performance: {
    governor: true,
    blurPlaceholder:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 12"><rect width="16" height="12" fill="#33241D"/></svg>'
      ),
  },
  seo: {
    title: 'Osteria Brava — Artisanal Italian Trattoria in Zurich',
    description:
      'Hand-rolled Tuscan pasta, 48-hour fermented Neapolitan pies, natural Italian wines, and candlelit hospitality in the heart of Zurich.',
    canonicalUrl: 'https://osteriabrava.example.com',
    keywords: [
      'Italian restaurant Zurich',
      'wood fired pizza',
      'handmade pasta',
      'Osteria Brava',
      'trattoria',
    ],
    ogImage:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1600&q=80',
    themeColor: '#B93E26',
    priceRange: '$$',
  },
  location: {
    city: 'Zurich',
    country: 'Switzerland',
    timezone: 'Europe/Zurich',
    address: 'Limmatquai 118, Niederdorf',
    postalCode: '8001 Zurich',
    coordinates: { lat: 47.3744, lng: 8.5441 },
    googleMapsUrl: 'https://maps.google.com/?q=47.3744,8.5441',
    neighborhoodNote: 'Steps from Central tram stop, tucked down a lantern-lit cobblestone lane.',
  },
  contact: {
    phone: '+41 44 555 01 94',
    whatsapp: '+41445550194',
    email: 'ciao@osteriabrava.ch',
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
  },
  hours: [
    { dayIndex: 1, day: 'Monday', shortDay: 'Mon', open: '11:30', close: '22:30' },
    { dayIndex: 2, day: 'Tuesday', shortDay: 'Tue', open: '11:30', close: '22:30' },
    { dayIndex: 3, day: 'Wednesday', shortDay: 'Wed', open: '11:30', close: '23:00' },
    { dayIndex: 4, day: 'Thursday', shortDay: 'Thu', open: '11:30', close: '23:00' },
    { dayIndex: 5, day: 'Friday', shortDay: 'Fri', open: '11:30', close: '23:59' },
    { dayIndex: 6, day: 'Saturday', shortDay: 'Sat', open: '12:00', close: '23:59' },
    { dayIndex: 0, day: 'Sunday', shortDay: 'Sun', open: '12:00', close: '21:30' },
  ],
  uiLabels: {
    openNow: 'Kitchen Open',
    closedNow: 'Resting',
    closesSoon: 'Last Orders Soon',
    opensAt: 'Opens at',
    skipLoader: 'Skip intro',
    viewLabel: 'View',
    dragLabel: 'Drag',
    reserveCta: 'Reserve a Table',
    menuCta: 'Explore Menu',
    backToTop: 'Back to top',
  },
  loader: {
    messages: [
      'Hand-rolling the bronze-die tagliatelle...',
      'Stoking the oak-fired terracotta oven to 450°C...',
      'Crushing sweet San Marzano tomatoes by hand...',
      'Dusting espresso cocoa over tonight’s tiramisu...',
    ],
    completionWord: 'Mangiamo!',
    durationMs: 2500,
  },
  hero: {
    eyebrow: 'EST. 1998 · ZURICH OLD TOWN',
    headline: 'Flour, Fire & Good Company',
    subheadline:
      'Forty-eight hour sourdough, bronze-extruded pasta rolled every morning, and recipes borrowed from our Nonna’s battered notebook.',
    badgeText: 'HANDMADE DAILY • WOOD FIRED • ZURICH • ',
    media: {
      type: 'image',
      src: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1800&q=85',
      poster:
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=75',
      alt: 'Warm candlelit dining room at Osteria Brava with rustic wooden tables',
    },
    floatingCutouts: [
      {
        id: 'cutout-pizza',
        src: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
        alt: 'Blistered wood-fired Margherita pizza',
        caption: '48h Sourdough',
        speed: -45,
        rotate: -8,
      },
      {
        id: 'cutout-pasta',
        src: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80',
        alt: 'Fresh ribbon pasta tossed in basil tomato sauce',
        caption: 'Rolled at 07:00',
        speed: 55,
        rotate: 9,
      },
    ],
  },
  marquees: {
    topWords: [
      'WOOD-FIRED PIES',
      'HAND-ROLLED PASTA',
      'SAN MARZANO',
      'NATURAL WINE',
      'WARM HOSPITALITY',
    ],
    bottomWords: [
      'SLOW FERMENTED',
      'TRUFFLE RISOTTO',
      'ESPRESSO TIRAMISU',
      'OLIVE OIL',
      'NONNA APPROVED',
    ],
  },
  story: {
    sectionLabel: 'OUR STORY',
    definitionPrefix: 'brava',
    definitionText:
      'A bustling neighborhood table where flour lingers on aprons, corks pop without ceremony, and every course arrives hot from the hearth.',
    highlightedPhrases: ['flour lingers on aprons', 'hot from the hearth'],
    paragraphs: [
      'When Chef Lorenzo Bellini arrived in Zurich from Siena with two copper pots and a cast-iron pasta roller, he wanted a dining room that felt like stepping into a Tuscan cousin’s kitchen—minus the hush of white-tablecloth dining.',
      'Today our dough rests two full days in cool cellars, our basil arrives before sunrise, and the mozzarella is pulled fresh every afternoon. Come hungry, stay loud, and always save room for the spoonful of mascarpone.',
    ],
    photos: [
      {
        id: 'story-1',
        src: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=80',
        alt: 'Heirloom tomato bruschetta drizzled with olive oil',
        caption: 'Morning prep, 08:15',
        rotate: -5,
      },
      {
        id: 'story-2',
        src: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=900&q=80',
        alt: 'Creamy saffron risotto plated in ceramic bowl',
        caption: 'Siena family recipe',
        rotate: 4,
      },
      {
        id: 'story-3',
        src: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=900&q=80',
        alt: 'Double shot Italian espresso with crema',
        caption: 'The final ritual',
        rotate: -3,
      },
    ],
    counters: [
      { id: 'years', value: 28, suffix: '+', label: 'Years of Craft' },
      { id: 'dishes', value: 140, suffix: 'k', label: 'Plates Shared' },
      { id: 'guests', value: 42, suffix: 'k+', label: 'Happy Guests' },
      { id: 'rating', value: 4.9, suffix: '★', decimals: 1, label: 'Average Rating' },
    ],
    signatureName: 'Lorenzo Bellini',
    signatureTitle: 'Chef-Patron & Dough Whisperer',
  },
  craftSteps: {
    eyebrow: 'THE RITUAL',
    title: 'How Our Margherita Comes Alive',
    subtitle: 'Five unhurried moments between the flour sack and your table.',
    dishName: 'La Regina Margherita',
    steps: [
      {
        step: 1,
        title: 'Tipo 00 Cloud Dough',
        description:
          'Stone-milled Neapolitan flour meets mountain spring water and wild starter for a 48-hour cold ferment.',
        ingredientKey: 'flour',
        colorToken: 'accent',
      },
      {
        step: 2,
        title: 'Crushed San Marzano',
        description:
          'Volcanic-soil plum tomatoes are crushed strictly by hand with sea salt—never cooked before the oven.',
        ingredientKey: 'tomato',
        colorToken: 'primary',
      },
      {
        step: 3,
        title: 'Fior di Latte Tears',
        description:
          'Freshly stretched Campanian cow-milk mozzarella torn into generous pillows for creamy melt.',
        ingredientKey: 'cheese',
        colorToken: 'surface',
      },
      {
        step: 4,
        title: 'Sweet Ligurian Basil',
        description:
          'Whole fragrant leaves tucked into the sauce and kissed with cold-pressed first-harvest olive oil.',
        ingredientKey: 'herb',
        colorToken: 'secondary',
      },
      {
        step: 5,
        title: '90 Seconds at 450°C',
        description:
          'Blistered leopard spots form over white-hot oak embers before the pie hits your wooden board.',
        ingredientKey: 'flame',
        colorToken: 'accent',
      },
    ],
  },
  signatureDishes: {
    eyebrow: 'HOUSE ICONS',
    title: 'Signature Plates',
    subtitle: 'Scroll through the dishes our regulars refuse to share.',
    items: [
      {
        id: 'sig-1',
        number: '01',
        name: 'Diavola del Vesuvio',
        subtitle: 'Wood-Fired Sourdough Pie',
        description:
          '48-hour blistered crust, crushed San Marzano, smoked scamorza, Calabrian nduja, and wildflower chili honey.',
        price: 26,
        currency: 'CHF ',
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80',
        tags: ['spicy'],
        spiceLevel: 4,
        prepTime: '9 min',
        note: 'Baked 90s in oak fire',
      },
      {
        id: 'sig-2',
        number: '02',
        name: 'Tagliatelle al Ragù Antico',
        subtitle: 'Egg-Yolk Ribbon Pasta',
        description:
          'Hand-cut 30-yolk ribbons coated in six-hour braised beef cheek, Sangiovese reduction, and 36-month Parmigiano.',
        price: 31,
        currency: 'CHF ',
        image:
          'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1200&q=80',
        tags: ['halal'],
        spiceLevel: 1,
        prepTime: '14 min',
        note: 'Rolled fresh at 7 AM',
      },
      {
        id: 'sig-3',
        number: '03',
        name: 'Risotto allo Zafferano',
        subtitle: 'Acquerello Aged Carnaroli',
        description:
          'Toast-finished rice steeped with Alpine saffron threads, whipped bone-free marrow butter, and crisp sage.',
        price: 34,
        currency: 'CHF ',
        image:
          'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=1200&q=80',
        tags: ['veg', 'gf'],
        spiceLevel: 0,
        prepTime: '18 min',
        note: '18-month aged grain',
      },
      {
        id: 'sig-4',
        number: '04',
        name: 'Bruschetta dell’Orto',
        subtitle: 'Charred Country Loaf',
        description:
          'Oven-charred sourdough rubbed with roasted garlic, marinated Vesuvio tomatoes, whipped ricotta, and aged Saba.',
        price: 17,
        currency: 'CHF ',
        image:
          'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=1200&q=80',
        tags: ['veg'],
        spiceLevel: 1,
        prepTime: '7 min',
        note: 'First harvest olive oil',
      },
      {
        id: 'sig-5',
        number: '05',
        name: 'Tiramisù della Casa',
        subtitle: 'Tableside Cocoa Dusting',
        description:
          'Savoiardi soaked in single-origin Roman espresso, whipped Lombardy mascarpone, and bitter Valrhona cocoa.',
        price: 15,
        currency: 'CHF ',
        image:
          'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1200&q=80',
        tags: ['veg'],
        spiceLevel: 0,
        prepTime: '5 min',
        note: 'Prepared without alcohol',
      },
    ],
  },
  menu: {
    eyebrow: 'LA CARTA',
    title: 'The Full Menu',
    subtitle: 'Seasonal market produce, handmade pasta, wood-fired pies, and sweet finales.',
    searchPlaceholder: 'Search dishes, ingredients, or dietary notes...',
    emptyMessage: 'Empty plate! No dishes matched your filter—try another taste.',
    categories: [
      { id: 'antipasti', label: 'Antipasti', subtitle: 'Small plates for the middle of the table' },
      { id: 'pasta', label: 'Pasta Fresca', subtitle: 'Bronze-die & hand-rolled daily' },
      { id: 'pizza', label: 'Forno a Legna', subtitle: '48-hour fermented oak-fired sourdough' },
      { id: 'dolci', label: 'Dolci & Caffè', subtitle: 'Sweet endings & Roman roast' },
    ],
    items: [
      {
        id: 'm-1',
        categoryId: 'antipasti',
        name: 'Bruschetta Pomodoro & Stracciatella',
        description: 'Charred levain bread, sweet datterini tomatoes, creamy Pugliese stracciatella, basil oil.',
        price: 17,
        image:
          'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=800&q=80',
        tags: ['veg'],
        featured: true,
      },
      {
        id: 'm-2',
        categoryId: 'antipasti',
        name: 'Carciofi alla Romana',
        description: 'Braised violet artichokes stuffed with mint, pecorino crumbs, and lemon zest.',
        price: 19,
        image:
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
        tags: ['veg', 'gf'],
      },
      {
        id: 'm-3',
        categoryId: 'antipasti',
        name: 'Polenta Croccante & Funghi',
        description: 'Wood-roasted porcini & chanterelles over crispy rosemary polenta squares.',
        price: 21,
        image:
          'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=80',
        tags: ['veg', 'gf'],
      },
      {
        id: 'm-4',
        categoryId: 'pasta',
        name: 'Tagliatelle al Ragù Antico',
        description: 'Hand-cut golden egg pasta, slow-simmered beef ragù, Parmigiano Reggiano.',
        price: 31,
        image:
          'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
        tags: ['halal'],
        featured: true,
      },
      {
        id: 'm-5',
        categoryId: 'pasta',
        name: 'Cacio e Pepe Tonnarelli',
        description: 'Thick square spaghetti emulsified with aged Pecorino Romano and toasted Sarawak pepper.',
        price: 26,
        image:
          'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
        tags: ['veg'],
      },
      {
        id: 'm-6',
        categoryId: 'pasta',
        name: 'Risotto allo Zafferano & Tartufo',
        description: 'Acquerello Carnaroli rice, saffron threads, black Alpine truffle shavings.',
        price: 34,
        image:
          'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=800&q=80',
        tags: ['veg', 'gf'],
        featured: true,
      },
      {
        id: 'm-7',
        categoryId: 'pasta',
        name: 'Penne all’Arrabbiata Brava',
        description: 'Bronze-die penne in fiery Calabrian chili, confit garlic, and sweet tomato passata.',
        price: 24,
        image:
          'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=800&q=80',
        tags: ['veg', 'spicy'],
      },
      {
        id: 'm-8',
        categoryId: 'pizza',
        name: 'La Regina Margherita',
        description: 'San Marzano DOP, fior di latte mozzarella, fresh sweet basil, extra virgin olive oil.',
        price: 22,
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
        tags: ['veg', 'halal'],
        featured: true,
      },
      {
        id: 'm-9',
        categoryId: 'pizza',
        name: 'Diavola del Vesuvio',
        description: 'Spicy Calabrian salami, smoked provola, chili-infused wildflower honey, oregano.',
        price: 26,
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
        tags: ['spicy'],
      },
      {
        id: 'm-10',
        categoryId: 'pizza',
        name: 'Bianca ai Quattro Formaggi',
        description: 'Gorgonzola dolce, taleggio, fior di latte, aged grana, crushed walnuts & thyme.',
        price: 25,
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
        tags: ['veg'],
      },
      {
        id: 'm-11',
        categoryId: 'dolci',
        name: 'Tiramisù della Casa',
        description: 'Velvety mascarpone cream, Roman espresso-soaked sponge, dark Valrhona cocoa.',
        price: 15,
        image:
          'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80',
        tags: ['veg'],
        featured: true,
      },
      {
        id: 'm-12',
        categoryId: 'dolci',
        name: 'Gelato Artigianale Duo',
        description: 'Bronte pistachio & burnt Sicilian almond gelato with crisp wafer.',
        price: 13,
        image:
          'https://images.unsplash.com/photo-1560008511-11c63416e52d?auto=format&fit=crop&w=800&q=80',
        tags: ['veg', 'gf'],
      },
      {
        id: 'm-13',
        categoryId: 'dolci',
        name: 'Doppio Espresso & Cantuccini',
        description: 'Double shot house Neapolitan roast served with warm almond biscotti.',
        price: 9,
        image:
          'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=800&q=80',
        tags: ['veg'],
      },
    ],
  },
  nameWall: {
    promptLine: 'Not sure what to order? Start here—or spin Nonna’s plate.',
    rowOne: ['MARGHERITA', 'CACIO E PEPE', 'TIRAMISU', 'BRUSCHETTA', 'DIAVOLA'],
    rowTwo: ['TAGLIATELLE', 'RISOTTO', 'GELATO', 'ESPRESSO', 'STRACCIATELLA'],
    rouletteTitle: 'Spin the Plate Roulette',
    rouletteSubtitle: 'Let fate pick tonight’s centerpiece from the kitchen pass.',
    rouletteButton: 'Spin the Plate',
    roulettePool: [
      {
        id: 'rp-1',
        name: 'Diavola del Vesuvio',
        category: 'Forno a Legna',
        price: 26,
        note: 'Blistered 48h crust with chili wildflower honey',
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'rp-2',
        name: 'Tagliatelle al Ragù Antico',
        category: 'Pasta Fresca',
        price: 31,
        note: '30-yolk ribbons & six-hour braised beef cheek',
        image:
          'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'rp-3',
        name: 'Risotto allo Zafferano',
        category: 'Pasta Fresca',
        price: 34,
        note: 'Alpine saffron threads & aged Carnaroli rice',
        image:
          'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'rp-4',
        name: 'Bruschetta dell’Orto',
        category: 'Antipasti',
        price: 17,
        note: 'Charred sourdough with Pugliese stracciatella',
        image:
          'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'rp-5',
        name: 'Tiramisù della Casa',
        category: 'Dolci & Caffè',
        price: 15,
        note: 'Roman espresso sponge & Valrhona cocoa snow',
        image:
          'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
      },
      {
        id: 'rp-6',
        name: 'Gelato Artigianale Duo',
        category: 'Dolci & Caffè',
        price: 13,
        note: 'Bronte pistachio & burnt Sicilian almond',
        image:
          'https://images.unsplash.com/photo-1560008511-11c63416e52d?auto=format&fit=crop&w=600&q=80',
      },
    ],
  },
  chefsSpecial: {
    eyebrow: 'TONIGHT ONLY',
    badge: 'CHEF’S SPECIAL • LIMITED PLATES • ',
    title: 'Black Truffle & Saffron Tagliolini',
    subtitle: 'Hand-cut 40-yolk pasta ribbons finished inside a hollowed wheel of aged Parmigiano.',
    description:
      'Every evening at 19:00, Chef Lorenzo shaves fresh Piedmontese black truffle over silky saffron-infused tagliolini with browned cultured butter and cracked Tellicherry pepper. Only twenty portions leave the pass each night.',
    price: 38,
    servingNote: 'Served tableside from the cheese wheel',
    image:
      'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1400&q=85',
    alt: 'Fresh handmade pasta ribbons finished with herbs and parmesan',
    highlights: ['20 Portions Nightly', 'Fresh Autumn Truffle', '40-Yolk Dough'],
    orbitLabels: ['Black Truffle', '40-Yolk Ribbon', '36m Parmigiano'],
  },
  gallery: {
    eyebrow: 'AT THE TABLE',
    title: 'Moments & Cravings',
    subtitle: 'Click any frame to inspect up close—then toss our favorite bites around below.',
    items: [
      {
        id: 'gal-1',
        image:
          'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
        alt: 'Candlelit evening dining room',
        caption: 'Friday night glow in Niederdorf',
        aspect: 'tall',
      },
      {
        id: 'gal-2',
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80',
        alt: 'Blistered pizza out of the wood oven',
        caption: '450°C leopard crust',
        aspect: 'square',
      },
      {
        id: 'gal-3',
        image:
          'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=1000&q=80',
        alt: 'Tomato bruschetta on wooden board',
        caption: 'Sun-ripened Vesuvio tomatoes',
        aspect: 'square',
      },
      {
        id: 'gal-4',
        image:
          'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=1000&q=80',
        alt: 'Creamy saffron risotto',
        caption: 'Mantecatura perfection',
        aspect: 'wide',
      },
      {
        id: 'gal-5',
        image:
          'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1000&q=80',
        alt: 'Layered Italian tiramisu dusted with cocoa',
        caption: 'Spoon-deep tiramisu',
        aspect: 'tall',
      },
      {
        id: 'gal-6',
        image:
          'https://images.unsplash.com/photo-1560008511-11c63416e52d?auto=format&fit=crop&w=1000&q=80',
        alt: 'Artisanal gelato scoops',
        caption: 'Bronte pistachio swirl',
        aspect: 'square',
      },
    ],
    playgroundTitle: 'Touch the Food!',
    playgroundHint: 'Grab, drag & toss our table favorites around — go on, play with your food.',
    playgroundCutouts: [
      {
        id: 'play-pizza',
        label: 'Wood-Fired Pie',
        image:
          'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80',
        initialX: -140,
        initialY: -20,
        initialRotate: -9,
      },
      {
        id: 'play-pasta',
        label: 'Fresh Tagliatelle',
        image:
          'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=500&q=80',
        initialX: 20,
        initialY: 25,
        initialRotate: 6,
      },
      {
        id: 'play-tiramisu',
        label: 'Nonna Tiramisu',
        image:
          'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=500&q=80',
        initialX: 165,
        initialY: -15,
        initialRotate: -5,
      },
      {
        id: 'play-espresso',
        label: 'Roman Espresso',
        image:
          'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=500&q=80',
        initialX: -45,
        initialY: -55,
        initialRotate: 12,
      },
    ],
  },
  reviews: {
    eyebrow: 'LOVE LETTERS',
    title: 'Word on the Cobblestones',
    subtitle: 'What our neighbors, critics, and pasta-obsessed regulars say.',
    items: [
      {
        id: 'rev-1',
        author: 'Elena Vance',
        role: 'Food Critic, Zurich Weekly',
        rating: 5,
        quote:
          'The blister on their 48-hour sourdough crust rivals the backstreets of Naples, and the tagliatelle feels like velvet wrapped in Sunday nostalgia.',
        avatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        dishOrdered: 'Diavola del Vesuvio',
      },
      {
        id: 'rev-2',
        author: 'Marco Rossi',
        role: 'Architect & Regular',
        rating: 5,
        quote:
          'Loud in the best possible way. You come in for a quick espresso and somehow leave three hours later after finishing the last spoon of tiramisu.',
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        dishOrdered: 'Tagliatelle al Ragù',
      },
      {
        id: 'rev-3',
        author: 'Sofia Lindqvist',
        role: 'Pastry Chef',
        rating: 5,
        quote:
          'Rarely do you find a savory kitchen that takes dessert this seriously. The mascarpone is cloud-light and the espresso soak is dead-on.',
        avatar:
          'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
        dishOrdered: 'Tiramisù della Casa',
      },
    ],
    marqueeQuotes: [
      '“Best crust in Zurich” — Zurich Weekly',
      '“Warmest service in town” — Gault&Millau Note',
      '“Unforgettable saffron risotto” — Local Guide',
      '“Feels like a Tuscan family Sunday” — Swiss Table',
      '“Five stars for the tiramisu alone” — Guest Review',
    ],
  },
  reservation: {
    eyebrow: 'BOOK YOUR SEAT',
    title: 'Reserve a Table',
    subtitle: 'Four quick steps. Save your seat by the brick oven or on the lantern terrace.',
    timeSlots: [
      '12:00',
      '12:45',
      '13:30',
      '18:00',
      '18:45',
      '19:30',
      '20:15',
      '21:00',
      '21:45',
    ],
    minGuests: 1,
    maxGuests: 20,
    notesPlaceholder: 'Allergies, birthday candle, window seat, or high chair...',
    successTitle: 'Tavola Riservata!',
    successSubtitle:
      'Your table request is locked in locally. Add it to your calendar or send directly via WhatsApp.',
  },
  faq: {
    eyebrow: 'GOOD TO KNOW',
    title: 'House Notes & FAQ',
    subtitle: 'Everything guests ask before stepping through the oak door.',
    amenities: [
      { id: 'am-1', iconKey: 'terrace', label: 'Lantern Terrace', detail: 'Heated Apr–Oct' },
      { id: 'am-2', iconKey: 'halal', label: 'Halal Cuts', detail: 'Certified beef & poultry' },
      { id: 'am-3', iconKey: 'kids', label: 'Bambini Welcome', detail: 'High chairs & half-plates' },
      { id: 'am-4', iconKey: 'wifi', label: 'Guest Wi-Fi', detail: 'Fast & free' },
      { id: 'am-5', iconKey: 'delivery', label: 'Hot Takeaway', detail: '15-min oven pickup' },
      { id: 'am-6', iconKey: 'accessible', label: 'Step-Free', detail: 'Accessible ground floor' },
    ],
    items: [
      {
        id: 'faq-1',
        question: 'Do you accommodate gluten-free or vegan guests?',
        answer:
          'Yes! Our saffron risotto, roasted polenta, and seasonal antipasti are naturally gluten-free, and we prepare a dedicated 48-hour gluten-free dough (please note cross-contact in a wood-fired oven). Vegan cheese and egg-free bronze pasta are always ready.',
      },
      {
        id: 'faq-2',
        question: 'Which meat dishes are Halal-certified?',
        answer:
          'All beef cheek ragù and chicken cuts on our menu are sourced from certified Halal suppliers and cooked in dedicated pans. Classic pork cured meats are clearly labeled and kept separate.',
      },
      {
        id: 'faq-3',
        question: 'Can we walk in without a reservation?',
        answer:
          'We keep 30% of our counter and terrace tables exclusively for walk-ins every evening. For groups of 5 or more, we recommend booking ahead.',
      },
      {
        id: 'faq-4',
        question: 'Do you host private family-style dinners?',
        answer:
          'Our brick-vaulted cellar room seats up to 22 guests for celebratory feasts with custom antipasti spreads and whole-table pasta service.',
      },
    ],
  },
  visitUs: {
    eyebrow: 'FIND THE HEARTH',
    title: 'Visit Osteria Brava',
    subtitle: 'Follow the scent of toasted sourdough and roasted garlic.',
    mapCaption: 'Limmatquai 118 · 2 min from Central Tram',
  },
  footer: {
    giantWordmark: 'OSTERIA BRAVA',
    newsletterTitle: 'Join Nonna’s Sunday Letter',
    newsletterSubtitle: 'Seasonal truffle arrivals, natural wine tastings & secret menu nights.',
    newsletterPlaceholder: 'you@example.com',
    newsletterSuccess: 'Benvenuto! You are on the kitchen list.',
    copyright: 'Crafted with flour, fire & motion.',
    easterEggHint: 'psst—tap the little pasta doodle',
  },
  features: {
    loader: true,
    customCursor: true,
    cursorTrail: true,
    particles: true,
    grain: true,
    scrollProgress: true,
    backToTop: true,
    scrollPathLine: true,
    buttonTextRoll: true,
    shineSweep: true,
    heatShimmer: true,
    spotlightReveal: true,
    odometer: true,
    splitFlap: true,
    konamiEasterEgg: true,
    hero: true,
    marquees: true,
    story: true,
    storyMagnifier: true,
    craftSteps: true,
    signatureDishes: true,
    fullMenu: true,
    nameWall: true,
    plateRoulette: true,
    chefsSpecial: true,
    gallery: true,
    playground: true,
    reviews: true,
    reservation: true,
    faq: true,
    visitUs: true,
    footer: true,
    curtainFooter: true,
    floatingWhatsapp: true,
    mobileBottomBar: true,
  },
};
