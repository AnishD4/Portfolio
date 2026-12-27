import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: 'var(--font-display)',
        serif: 'var(--font-serif)',
        body: 'var(--font-body)',
        mono: 'var(--font-mono)',
      },
      colors: {
        background: '#070a12',
        paper: { DEFAULT: '#ece7dc', dim: '#9c9a94', faint: '#5f6068' },
        ink: { DEFAULT: '#070a12', raised: '#0c111d' },
        accent: '#e23a3f',
        rule: { DEFAULT: 'rgba(236, 231, 220, 0.12)', strong: 'rgba(236, 231, 220, 0.28)' },
        ember: '#ff4655',
        sky: '#7fa7ff',
        jade: '#a9c1ff',
        highlight: '#e3e9f6',
        text: '#eef0f6',
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        marquee: 'marquee 60s linear infinite',
        'marquee-reverse': 'marquee 70s linear infinite reverse',
        'pulse-ring': 'pulse-ring 1.2s ease-out infinite',
        'spin-chi': 'spin-chi 1.4s cubic-bezier(0.22, 1, 0.36, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.9' },
          '100%': { transform: 'scale(1.2)', opacity: '0' },
        },
        'spin-chi': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
export default config

