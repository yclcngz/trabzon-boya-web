/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./yonetim.html"],
  theme: {
    extend: {
      colors: {
        bordo: {
          50: "#fdf2f5",
          100: "#fce7ee",
          200: "#facfdd",
          300: "#f7a8c2",
          400: "#f0729b",
          500: "#e34276",
          600: "#9e113c",
          700: "#820c30",
          800: "#630824",
          900: "#470419",
          950: "#2b010e",
        },
        tsmavi: {
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#009fe3",
          600: "#0284c7",
          700: "#0369a1",
        },
      },
    },
  },
  plugins: [],
};
