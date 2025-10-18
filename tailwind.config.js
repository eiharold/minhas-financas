/** @type {import('tailwindcss').Config} */
export default {
  // Adicione esta linha:
  darkMode: 'class',

  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#f71242',
      }
    },
  },
  plugins: [],
}