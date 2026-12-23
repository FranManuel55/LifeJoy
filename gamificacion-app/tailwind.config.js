/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Fondos, del más profundo al más elevado
        ink: { 950: "#070a14", 900: "#0c1120", 800: "#141b2e", 700: "#1f2942" },
        // Dorado = acción principal y recompensas
        gold: { 300: "#fcd34d", 400: "#fbbf24", 500: "#f59e0b" },
        // Color variable: lo define --accent (ver utils/theme.js)
        accent: "rgb(var(--accent) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Chakra Petch", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}
