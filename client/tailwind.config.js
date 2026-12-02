/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f3ff',
          100: '#d9e0ff',
          200: '#b3c1ff',
          300: '#8da2ff',
          400: '#6683ff',
          500: '#4064ff',
          600: '#1a45ff',
          700: '#0033e6',
          800: '#0029b3',
          900: '#001f80',
          950: '#0a1628',
        },
      },
    },
  },
  plugins: [],
}
