/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef7f6",
          100: "#d7ece9",
          200: "#b0d9d3",
          300: "#82c0b7",
          400: "#57a599",
          500: "#3a8a7d",
          600: "#2c6f64",
          700: "#255950",
          800: "#204741",
          900: "#1c3b36",
        },
      },
      fontFamily: {
        sans: ["Noto Sans Georgian", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};