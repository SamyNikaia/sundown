import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#0d0820', 900: '#16102e', 800: '#1e1740', 700: '#2a2052' },
        gold: { 50: '#fef6dd', 100: '#fce8a4', 300: '#f2c84b', 500: '#c8920e', 700: '#7a5a08' },
        sunset: { peach: '#ffb088', coral: '#ff7a6e', pink: '#e25e7c', plum: '#b34d8f', violet: '#4b3fb5' },
        palm: { 500: '#2d6a4f', 300: '#74c69d' },
        cream: '#f6e7c8',
        bone: '#efe1c5',
        hotpink: '#ff5c8a',
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      backgroundImage: {
        'sunset': 'linear-gradient(180deg, #ffb088 0%, #ff7a6e 22%, #e25e7c 45%, #b34d8f 68%, #4b3fb5 88%, #1a1535 100%)',
        'sunset-soft': 'linear-gradient(180deg, rgba(255,176,136,0.18) 0%, rgba(226,94,124,0.12) 50%, rgba(75,63,181,0.08) 100%)',
        'goldline': 'linear-gradient(90deg, transparent 0%, #f2c84b 20%, #c8920e 50%, #f2c84b 80%, transparent 100%)',
      },
      boxShadow: {
        gold: '0 0 0 1px rgba(242, 200, 75, 0.4), 0 8px 24px -8px rgba(242, 200, 75, 0.35)',
        sunset: '0 12px 40px -16px rgba(226, 94, 124, 0.6)',
      },
      keyframes: {
        shimmer: {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        rise: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 2.4s ease-in-out infinite',
        rise: 'rise 320ms ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
