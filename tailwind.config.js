/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0B1018',
        surface: '#151D29',
        surfaceLight: '#1C2736',
        solanaGreen: '#14F195',
        solanaPurple: '#9945FF',
        geckoGreen: '#8DC63F'
      }
    }
  },
  plugins: []
};
