/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sos: {
          red: '#dc2626',
          darkred: '#991b1b',
          glow: 'rgba(220,38,38,0.4)',
        },
        navy: {
          950: '#060810',
          900: '#0B0F1E',
          800: '#111827',
          700: '#1A2236',
          600: '#1F2C42',
          500: '#2D4060',
          400: '#6B8BAE',
          300: '#8AAAC8',
          200: '#ADC8E0',
          100: '#D0E2F0',
          50:  '#EEF5FA',
        },
      },
      animation: {
        'pulse-sos': 'pulseSOS 1.8s ease-in-out infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        pulseSOS: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(220,38,38,0.7)', transform: 'scale(1)' },
          '50%': { boxShadow: '0 0 0 40px rgba(220,38,38,0)', transform: 'scale(1.04)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
