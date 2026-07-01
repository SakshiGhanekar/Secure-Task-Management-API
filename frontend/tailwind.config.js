/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: 'rgb(var(--primary-color) / <alpha-value>)',
        secondary: 'var(--secondary-color, #1e293b)',
        background: 'var(--bg-color, #0f172a)',
        surface: 'var(--surface-color, #1e293b)',
      }
    },
  },
  plugins: [],
}
