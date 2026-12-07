import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './config/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--rgb-primary) / <alpha-value>)',
        secondary: 'rgb(var(--rgb-secondary) / <alpha-value>)',
        accent: 'rgb(var(--rgb-accent) / <alpha-value>)',
        bg: 'rgb(var(--rgb-bg) / <alpha-value>)',
        surface: 'rgb(var(--rgb-surface) / <alpha-value>)',
        ink: 'rgb(var(--rgb-text) / <alpha-value>)',
        'ink-muted': 'rgb(var(--rgb-text-muted) / <alpha-value>)',
        borderc: 'rgb(var(--rgb-border) / <alpha-value>)',
      },
      fontFamily: {
        display: ['var(--theme-font-display)', 'Georgia', 'serif'],
        body: ['var(--theme-font-body)', 'system-ui', 'sans-serif'],
        script: ['var(--theme-font-script)', 'cursive'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        button: 'var(--radius-button)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        editorial: '0 20px 60px -15px rgb(var(--rgb-text) / 0.22)',
        glow: '0 0 40px -10px rgb(var(--rgb-accent) / 0.45)',
      },
    },
  },
  plugins: [],
};

export default config;
