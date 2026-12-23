/**
 * appTheme.js
 * Temas que elige cada persona: un fondo y un color principal.
 *
 * Los colores son tríos RGB que se asignan a variables CSS. Tailwind las usa en
 * las clases ink-* (fondos) y brand-* (color principal), ver tailwind.config.js.
 * Los colores con significado (vida, daño, áreas) no cambian: están en theme.js.
 */

// shades: del fondo más profundo al más elevado. glow: luz de la esquina inferior.
export const BACKGROUNDS = {
    night: { label: "Noche", shades: ["7 10 20", "12 17 32", "20 27 46", "31 41 66"], glow: "59 80 180" },
    ocean: { label: "Océano", shades: ["4 16 25", "7 25 38", "13 40 58", "23 58 81"], glow: "14 116 170" },
    forest: { label: "Bosque", shades: ["6 15 12", "10 24 19", "17 38 31", "28 56 46"], glow: "22 120 90" },
    plum: { label: "Ciruela", shades: ["15 8 23", "23 13 35", "37 23 54", "54 35 77"], glow: "130 60 190" },
    wine: { label: "Vino", shades: ["19 7 12", "29 12 19", "46 21 32", "67 33 48"], glow: "170 40 90" },
    black: { label: "Negro", shades: ["0 0 0", "11 11 13", "23 23 26", "38 38 43"], glow: "70 70 80" },
};

// Tonos claro, medio e intenso. No hay rojo ni verde: ya significan daño y logro.
export const COLORS = {
    gold: { label: "Dorado", shades: ["252 211 77", "251 191 36", "245 158 11"] },
    orange: { label: "Naranja", shades: ["253 186 116", "251 146 60", "249 115 22"] },
    pink: { label: "Rosa", shades: ["249 168 212", "244 114 182", "236 72 153"] },
    lilac: { label: "Lila", shades: ["216 180 254", "192 132 252", "168 85 247"] },
    sky: { label: "Celeste", shades: ["125 211 252", "56 189 248", "14 165 233"] },
    lime: { label: "Lima", shades: ["190 242 100", "163 230 53", "132 204 22"] },
};

export const PRESETS = [
    { name: "Clásico", background: "night", color: "gold" },
    { name: "Marea", background: "ocean", color: "sky" },
    { name: "Selva", background: "forest", color: "lime" },
    { name: "Hechizo", background: "plum", color: "lilac" },
    { name: "Romance", background: "wine", color: "pink" },
    { name: "Eclipse", background: "black", color: "orange" },
];

export const DEFAULT_THEME = { background: "night", color: "gold" };

const STORAGE_KEY = "lifejoy-theme";

/** Descarta valores desconocidos (ej: un tema que ya no existe). */
export const resolveTheme = (theme) => ({
    background: Object.hasOwn(BACKGROUNDS, theme?.background ?? "") ? theme.background : DEFAULT_THEME.background,
    color: Object.hasOwn(COLORS, theme?.color ?? "") ? theme.color : DEFAULT_THEME.color,
});

/** Variables CSS de un tema. Sirven para toda la app o para una vista previa. */
export const getThemeVars = (theme) => {
    const { background, color } = resolveTheme(theme);
    const { shades: ink, glow } = BACKGROUNDS[background];
    const { shades: brand } = COLORS[color];

    return {
        "--ink-950": ink[0],
        "--ink-900": ink[1],
        "--ink-800": ink[2],
        "--ink-700": ink[3],
        "--glow": glow,
        "--brand-300": brand[0],
        "--brand-400": brand[1],
        "--brand-500": brand[2],
        "--accent": brand[1],
    };
};

/** Aplica el tema a toda la página y lo recuerda en este dispositivo. */
export const applyTheme = (theme) => {
    const vars = getThemeVars(theme);
    Object.entries(vars).forEach(([name, value]) => document.documentElement.style.setProperty(name, value));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", `rgb(${vars["--ink-950"].replaceAll(" ", ", ")})`);

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(resolveTheme(theme)));
    } catch {
        // Sin almacenamiento (ej: modo privado) el tema igual se guarda en la cuenta
    }
};

/** Último tema usado en este dispositivo, para mostrarlo antes de cargar la partida. */
export const loadStoredTheme = () => {
    try {
        return resolveTheme(JSON.parse(localStorage.getItem(STORAGE_KEY)));
    } catch {
        return DEFAULT_THEME;
    }
};
