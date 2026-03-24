/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1a1a1a",
        gold: "#c9a96e",
        maison: {
          400: "#c9a96e",
          500: "#b8965c",
        },
      },
      fontFamily: {
        body: ["Montserrat", "sans-serif"],
        heading: ["Cormorant Garamond", "serif"],
      },
    },
  },
  plugins: [],
};