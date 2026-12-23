const themeColor = (name, shades) => Object.fromEntries(
  shades.map(shade => [shade, `rgb(var(--${name}-${shade}) / <alpha-value>)`])
);

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Estos dos los define el tema elegido (ver utils/appTheme.js):
        // ink = fondos, del más profundo al más elevado
        ink: themeColor("ink", [950, 900, 800, 700]),
        // brand = acción principal y recompensas
        brand: themeColor("brand", [300, 400, 500]),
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
