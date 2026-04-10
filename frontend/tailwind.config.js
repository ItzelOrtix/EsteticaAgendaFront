/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50:  '#fdfaf5',
          100: '#faf3e7',
          200: '#f5e8d0',
          300: '#ecdbb8',
          400: '#e0c99a',
        },
        blush: {
          50:  '#fdf2f4',
          100: '#fbe8ec',
          200: '#f5c9d4',
          300: '#eda8ba',
          400: '#e0849e',
          500: '#c96081',
          DEFAULT: '#c96081',
        },
        mauve: {
          50:  '#f7f3f7',
          100: '#ede4ed',
          200: '#d9c8d9',
          300: '#c0a5c0',
          400: '#a17da1',
          500: '#7d5b7d',
          DEFAULT: '#7d5b7d',
        },
        gold: {
          100: '#fef9ed',
          200: '#fcefc5',
          300: '#f9e09a',
          400: '#f4cc6a',
          500: '#e9b42b',
          DEFAULT: '#e9b42b',
        },
        warm: {
          50:  '#faf8f5',
          100: '#f5f0e8',
          200: '#ebe0d0',
          300: '#d9c8b0',
          400: '#c4aa88',
          500: '#a88b65',
          600: '#8a6e47',
        },
        espresso: {
          50:  '#f7f3ef',
          100: '#ede3d9',
          200: '#d5c0aa',
          300: '#b89b7e',
          400: '#9b7959',
          500: '#7d5e3c',
          600: '#5f4527',
          700: '#3f2e17',
          800: '#261d13',
          900: '#15100a',
          DEFAULT: '#261d13',
        },
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Playfair Display', 'Georgia', 'serif'],
        sans:  ['var(--font-lato)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '10xl': ['10rem',  { lineHeight: '1' }],
        '9xl':  ['8rem',   { lineHeight: '1' }],
        '8xl':  ['6rem',   { lineHeight: '1' }],
        '7xl':  ['4.5rem', { lineHeight: '1' }],
      },
      letterSpacing: {
        widest2: '0.4em',
        widest3: '0.6em',
      },
      animation: {
        'fade-in':       'fadeIn 0.6s ease-in-out',
        'slide-up':      'slideUp 0.5s ease-out',
        'pulse-soft':    'pulseSoft 2s infinite',
        'float':         'float 4s ease-in-out infinite',
        'sparkle':       'sparkle 2.5s ease-in-out infinite',
        'fade-in-up':    'fadeInUp 0.6s ease-out both',
        'scale-in':      'scaleIn 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275) both',
        'shimmer-slide': 'shimmerSlide 2s linear infinite',
        'draw-line':     'drawLine 1.2s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.6' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        sparkle: {
          '0%, 100%': { opacity: '0', transform: 'scale(0) rotate(0deg)' },
          '50%':      { opacity: '1', transform: 'scale(1) rotate(180deg)' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.88)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        shimmerSlide: {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition:  '1000px 0' },
        },
        drawLine: {
          from: { transform: 'scaleX(0)' },
          to:   { transform: 'scaleX(1)' },
        },
      },
    },
  },
  plugins: [],
};
