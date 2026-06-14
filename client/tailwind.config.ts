import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#e0e9ff',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          900: '#1e1b4b',
        },
        surface: {
          700: '#0f172a',
          800: '#0a0f1e',
          900: '#060b15',
        },
      },
      animation: {
        'price-up':    'priceUp 0.6s ease-out forwards',
        'price-down':  'priceDown 0.6s ease-out forwards',
        'pulse-soft':  'pulseSoft 2s ease-in-out infinite',
        'fade-in':     'fadeIn 0.3s ease-out',
        'slide-in':    'slideIn 0.25s ease-out',
        'slide-up':    'slideUp 0.3s ease-out',
      },
      keyframes: {
        priceUp: {
          '0%':   { backgroundColor: 'rgba(34, 197, 94, 0.25)' },
          '100%': { backgroundColor: 'transparent' },
        },
        priceDown: {
          '0%':   { backgroundColor: 'rgba(239, 68, 68, 0.25)' },
          '100%': { backgroundColor: 'transparent' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.4' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%':   { transform: 'translateY(-8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
      },
      boxShadow: {
        'glow-brand':  '0 0 20px rgba(99, 102, 241, 0.25)',
        'glow-green':  '0 0 20px rgba(34, 197, 94, 0.25)',
        'glow-red':    '0 0 20px rgba(239, 68, 68, 0.25)',
        'card':        '0 4px 24px rgba(0, 0, 0, 0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
