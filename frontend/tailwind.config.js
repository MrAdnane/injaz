/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950:'#121212', 900:'#1A1A1A', 800:'#1E1E1E', 700:'#222222', 600:'#2A2A2A' },
        teal2: '#2DD4BF',
        emerald2: '#10B981',
      },
      fontFamily: { sans: ['Tajawal','Cairo','Inter','system-ui','sans-serif'] },
    },
  },
  plugins: [require('tailwindcss/plugin')(function({ addVariant }) { addVariant('light', 'html.light &'); })],
}
