/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#07090F',
        surface: '#0E131F',
        surfaceLight: '#161D2F',
        solanaGreen: '#14F195',
        solanaPurple: '#9945FF',
        geckoGreen: '#8DC63F'
      }
    }
  },
  plugins: []
};
