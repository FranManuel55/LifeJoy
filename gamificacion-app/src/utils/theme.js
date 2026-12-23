/**
 * theme.js
 * Único lugar donde se definen los colores con significado (áreas y vida).
 * Los que cada persona puede cambiar están en appTheme.js.
 *
 * Cada color es un trío RGB que se asigna a la variable CSS --accent.
 * Los hijos lo usan con clases de Tailwind: text-accent, bg-accent/15, etc.
 */
import { CATEGORY_CONFIG } from "./constants";

const ACCENTS = {
    blue: "96 165 250",
    red: "251 113 133",
    amber: "251 146 60", // Anaranjado, para no confundirse con el dorado predeterminado
    emerald: "52 211 153",
    violet: "167 139 250",
    cyan: "34 211 238",
    gray: "148 163 184",
};

const toStyle = (rgb) => ({ "--accent": rgb });

const getCategoryRgb = (categoryId) => ACCENTS[CATEGORY_CONFIG[categoryId]?.color] || ACCENTS.gray;

/** Style para teñir un elemento con el color de su área de vida. */
export const categoryAccent = (categoryId) => toStyle(getCategoryRgb(categoryId));

/** "255 0 0" -> "#ff0000", para librerías que no entienden CSS (confeti). */
export const rgbToHex = (rgb) => (
    "#" + rgb.split(" ").map(n => Number(n).toString(16).padStart(2, "0")).join("")
);

export const getCategoryHex = (categoryId) => rgbToHex(getCategoryRgb(categoryId));

export const isLifeCritical = (life) => life < 30;

/** Style según la vida: verde estable, ámbar en riesgo, rojo crítico. */
export const lifeAccent = (life) => {
    if (isLifeCritical(life)) return toStyle("248 75 75");
    if (life < 60) return toStyle("251 191 36");
    return toStyle("52 211 153");
};
