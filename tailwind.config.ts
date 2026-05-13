import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      opacity: {
        8: '0.08',
        12: '0.12',
        15: '0.15',
        18: '0.18',
        22: '0.22',
        28: '0.28',
        32: '0.32',
        35: '0.35',
        38: '0.38',
        45: '0.45',
        55: '0.55',
        65: '0.65',
        85: '0.85',
      },
      colors: {
        cream: '#f6efe2',
        paper: '#fbf6e8',
        shell: '#fff7e6',
        ink: {
          DEFAULT: '#142a22',
          50: '#dbe7df',
          100: '#c1cfc7',
          300: '#7a948a',
          500: '#39604f',
          700: '#1f3f33',
          900: '#142a22',
        },
        gold: {
          50: '#fef6dd',
          100: '#fce8a4',
          300: '#e8c685',
          500: '#c9a062',
          700: '#9b7a48',
          900: '#5a4520',
        },
        rose: {
          100: '#fbd4d8',
          300: '#f5c0c5',
          500: '#d9707d',
          700: '#a8485a',
          900: '#6f2d3a',
        },
        palm: {
          100: '#dbe7df',
          300: '#a8d5b6',
          500: '#5a8c6e',
          700: '#2d6a4f',
          900: '#142a22',
        },
        felt: {
          700: '#1a4030',
          900: '#0d2418',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 8px 32px -16px rgba(31, 63, 51, 0.25)',
        warm: '0 12px 36px -16px rgba(217, 112, 125, 0.30)',
        gold: '0 0 0 1px rgba(201, 160, 98, 0.30), 0 8px 24px -12px rgba(201, 160, 98, 0.35)',
      },
      backgroundImage: {
        'goldline': 'linear-gradient(90deg, transparent 0%, #c9a062 20%, #9b7a48 50%, #c9a062 80%, transparent 100%)',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        deal: {
          '0%':   { opacity: '0', transform: 'translate(180px, -120px) rotate(-22deg) scale(0.85)' },
          '60%':  { opacity: '1' },
          '100%': { opacity: '1', transform: 'translate(0, 0) rotate(0deg) scale(1)' },
        },
        flipReveal: {
          '0%':   { transform: 'rotateY(180deg) scale(0.95)', opacity: '0' },
          '40%':  { opacity: '1' },
          '100%': { transform: 'rotateY(0) scale(1)', opacity: '1' },
        },
        winPulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201, 160, 98, 0)' },
          '50%':      { boxShadow: '0 0 0 14px rgba(201, 160, 98, 0.28)' },
        },
        lossShake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-4px)' },
          '40%, 80%': { transform: 'translateX(4px)' },
        },
        shimmer: {
          '0%, 100%': { opacity: '0.7' },
          '50%':      { opacity: '1' },
        },
      },
      animation: {
        rise: 'rise 320ms ease-out both',
        deal: 'deal 460ms cubic-bezier(.2,.8,.2,1) both',
        'flip-reveal': 'flipReveal 520ms cubic-bezier(.2,.8,.2,1) both',
        'win-pulse': 'winPulse 1.6s ease-in-out',
        'loss-shake': 'lossShake 420ms ease-in-out',
        shimmer: 'shimmer 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
