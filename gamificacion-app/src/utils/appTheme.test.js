import test from "node:test";
import assert from "node:assert/strict";
import { BACKGROUNDS, COLORS, DEFAULT_THEME, PRESETS, getThemeVars, resolveTheme } from "./appTheme.js";

const luminance = (rgb) => {
    const [r, g, b] = rgb.split(" ").map(n => {
        const c = Number(n) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
};

test("un tema desconocido o vacío usa el predeterminado", () => {
    assert.deepEqual(resolveTheme(undefined), DEFAULT_THEME);
    assert.deepEqual(resolveTheme(null), DEFAULT_THEME);
    assert.deepEqual(resolveTheme({ background: "toString", color: "pink" }), { background: "night", color: "pink" });
});

test("los temas listos usan fondos y colores que existen", () => {
    PRESETS.forEach(({ background, color }) => assert.deepEqual(resolveTheme({ background, color }), { background, color }));
});

test("todas las combinaciones se pueden leer (contraste AA)", () => {
    for (const background of Object.keys(BACKGROUNDS)) {
        for (const color of Object.keys(COLORS)) {
            const vars = getThemeVars({ background, color });
            const id = `${background} + ${color}`;
            assert.ok(contrast(vars["--brand-400"], vars["--ink-800"]) >= 4.5, `${id}: color sobre panel`);
            assert.ok(contrast(vars["--brand-500"], vars["--ink-950"]) >= 4.5, `${id}: texto del botón`);
            assert.ok(contrast("148 163 184", vars["--ink-800"]) >= 4.5, `${id}: texto secundario`);
        }
    }
});
