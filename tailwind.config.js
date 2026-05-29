/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  important: '#root',
  theme: {
    extend: {
      colors: {
        'game-bg': '#0f0f1a',
        'game-surface': '#1a1a2e',
        'snake-head': '#00e676',
        'snake-body': '#00c853',
        'snake-tail': '#009624',
        'food': '#ff1744',
        'grid-line': 'rgba(255,255,255,0.03)',
      },
      animation: {
        'pulse-food': 'pulse-food 0.8s ease-in-out infinite',
        'fade-in': 'fade-in 0.3s ease-out',
      },
      keyframes: {
        'pulse-food': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.15)', opacity: '0.8' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
  corePlugins: {
    preflight: false,
  },
};
