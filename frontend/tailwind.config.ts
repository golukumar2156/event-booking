import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#1c1b33', soft: '#47465f', faint: '#77768f' },
        paper: { DEFAULT: '#f6f4fb', deep: '#ebe7f5', edge: '#d9d3ea' },
        violet: { DEFAULT: '#5b3df5', dark: '#4427d8', light: '#e9e4ff' },
        // `dark` shades are for text on light surfaces, where the base colours lack contrast.
        stamp: { DEFAULT: '#ff5a4e', dark: '#c4302a', light: '#ffe5e2' },
        mint: { DEFAULT: '#1f9d6b', dark: '#157a52', light: '#dcf3e9' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        stub: '0 18px 40px -20px rgba(28, 27, 51, 0.55)',
        soft: '0 1px 2px rgba(28, 27, 51, 0.06), 0 8px 24px -12px rgba(28, 27, 51, 0.18)',
      },
      keyframes: {
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        'slide-up': 'slide-up 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'fade-in': 'fade-in 160ms ease-out',
      },
    },
  },
  plugins: [],
} satisfies Config;
