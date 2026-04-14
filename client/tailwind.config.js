/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Exo 2"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-sm':    '0 0 0 1px rgba(99,102,241,0.2), 0 0 12px rgba(99,102,241,0.12)',
        'glow':       '0 0 0 1px rgba(99,102,241,0.3), 0 0 25px rgba(99,102,241,0.18)',
        'glow-cyan':  '0 0 0 1px rgba(6,182,212,0.3),  0 0 20px rgba(6,182,212,0.15)',
        'card':       '0 2px 8px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)',
        'card-hover': '0 4px 20px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.28), 0 0 18px rgba(99,102,241,0.1)',
        'modal':      '0 25px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.07)',
        'glass':      '0 0 0 1px rgba(255,255,255,0.06), 0 4px 20px rgba(0,0,0,0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.15s ease-out',
        'slide-up': 'slideUp 0.2s ease-out',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
