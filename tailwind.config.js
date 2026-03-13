/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        binance: {
          yellow: '#F0B90B',
          'yellow-hover': '#d4a400',
          bg: '#0B0E11',
          'bg-secondary': '#1E2329',
          'bg-card': '#181A20',
          'bg-hover': '#2B3139',
          border: '#2B3139',
          text: '#EAECEF',
          'text-secondary': '#848E9C',
          green: '#0ECB81',
          red: '#F6465D',
        },
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
