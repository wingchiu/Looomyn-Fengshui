import type { Config } from 'tailwindcss'
import forms from '@tailwindcss/forms'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F4',
        ink: '#1A1A2E',
        gold: '#C9A84C',
        'gold-light': '#E8C97A',
        jade: '#4A7C6F',
        cinnabar: '#C0392B',
        mist: '#F0EDE8',
        stone: '#8A8A8A',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['"Noto Serif SC"', '"Playfair Display"', 'Georgia', 'serif'],
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-gold': 'pulse 1.5s cubic-bezier(0.4,0,0.6,1) infinite',
        'figure-eight': 'figureEight 4s ease-in-out infinite',
      },
    },
  },
  plugins: [forms],
} satisfies Config
