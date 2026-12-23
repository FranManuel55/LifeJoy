import { Check, Heart } from "lucide-react";
import { BACKGROUNDS, COLORS, PRESETS, getThemeVars, resolveTheme } from "../utils/appTheme";

/** Selector de tema. Los cambios se ven en toda la app al instante. */
const ThemePicker = ({ theme, onChange }) => {
    const current = resolveTheme(theme);

    return (
        <div className="space-y-8">
            <fieldset>
                <legend className={LEGEND}>Temas</legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {PRESETS.map(({ name, background, color }) => (
                        <PresetCard
                            key={name}
                            name={name}
                            theme={{ background, color }}
                            checked={current.background === background && current.color === color}
                            onSelect={() => onChange({ background, color })}
                        />
                    ))}
                </div>
            </fieldset>

            <SwatchGroup
                legend="Color principal"
                name="theme-color"
                options={COLORS}
                selected={current.color}
                getSwatch={({ shades }) => `rgb(${shades[1]})`}
                onSelect={(color) => onChange({ ...current, color })}
            />

            <SwatchGroup
                legend="Fondo"
                name="theme-background"
                options={BACKGROUNDS}
                selected={current.background}
                getSwatch={({ shades, glow }) => `linear-gradient(135deg, rgb(${glow}), rgb(${shades[1]}) 75%)`}
                onSelect={(background) => onChange({ ...current, background })}
            />
        </div>
    );
};

const LEGEND = "mb-3 font-display text-xl font-bold text-white";
const FOCUS = "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white";

// Las variables del tema se aplican solo a la tarjeta: es una vista previa real
const PresetCard = ({ name, theme, checked, onSelect }) => (
    <label
        style={getThemeVars(theme)}
        className={`relative cursor-pointer overflow-hidden rounded-2xl border bg-ink-950 p-3 transition-colors ${FOCUS}
            ${checked ? "border-brand-400 ring-1 ring-brand-400" : "border-white/10 hover:border-white/30"}`}
    >
        <input type="radio" name="theme-preset" checked={checked} onChange={onSelect} className="sr-only" />

        <span className="block rounded-xl border border-white/[0.07] bg-ink-800 p-3" aria-hidden="true">
            <span className="flex items-center gap-2">
                <Heart className="h-5 w-5 fill-brand-400 text-brand-400" />
                <span className="h-1.5 flex-1 rounded-full bg-white/20" />
            </span>
            <span className="mt-3 block h-1.5 rounded-full bg-white/10">
                <span className="block h-full w-2/3 rounded-full bg-gradient-to-r from-brand-500 to-brand-300" />
            </span>
            <span className="mt-3 block h-5 rounded-md bg-gradient-to-b from-brand-300 to-brand-500" />
        </span>

        <span className="mt-2.5 flex items-center justify-between font-semibold text-white">
            {name}
            {checked && <Check className="h-5 w-5 text-brand-400" strokeWidth={3} />}
        </span>
    </label>
);

const SwatchGroup = ({ legend, name, options, selected, getSwatch, onSelect }) => (
    <fieldset>
        <legend className={LEGEND}>{legend}</legend>
        <div className="grid grid-cols-3 gap-y-4 sm:grid-cols-6">
            {Object.entries(options).map(([id, option]) => {
                const isSelected = id === selected;
                return (
                    <label key={id} className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl py-1 text-sm transition-colors ${FOCUS} ${isSelected ? "font-semibold text-white" : "text-slate-400 hover:text-white"}`}>
                        <input type="radio" name={name} checked={isSelected} onChange={() => onSelect(id)} className="sr-only" />
                        <span
                            style={{ background: getSwatch(option) }}
                            className={`flex h-12 w-12 items-center justify-center rounded-full ring-offset-4 ring-offset-ink-950 ${isSelected ? "ring-2 ring-white" : "ring-1 ring-white/25"}`}
                        >
                            {isSelected && <Check className={`h-5 w-5 ${name === "theme-color" ? "text-ink-950" : "text-white"}`} strokeWidth={3} />}
                        </span>
                        {option.label}
                    </label>
                );
            })}
        </div>
    </fieldset>
);

export default ThemePicker;
