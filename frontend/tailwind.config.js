/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#f3f8f2',
          100: '#e2efe0',
          200: '#c5dfc2',
          300: '#9ac797',
          400: '#67a664',
          500: '#428740',
          600: '#2f6c2e',
          700: '#265626',
          800: '#204521',
          900: '#1b391c'
        },
        earth: {
          50: '#faf8f5',
          100: '#f3ede3',
          200: '#e5d8c5',
          300: '#d4be9f',
          400: '#be9d73',
          500: '#a88153',
          600: '#8d6842',
          700: '#725136'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Telugu', 'Noto Sans Devanagari', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
