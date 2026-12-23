import { Check, Coins, Lock } from "lucide-react";
import ItemThumb from "./ItemThumb";

/** Cantidad de monedas con su ícono. */
export const CoinAmount = ({ value, className = "" }) => (
    <span className={`inline-flex items-center gap-1.5 font-display font-bold text-brand-400 ${className}`}>
        <Coins className="h-[1.1em] w-[1.1em]" aria-hidden="true" />
        {value}
        <span className="sr-only">monedas</span>
    </span>
);

/** Fila de colores para elegir uno. */
export const Swatches = ({ label, options, value, onChange }) => (
    <fieldset>
        <legend className="mb-2 text-sm font-semibold text-slate-300">{label}</legend>
        <div className="flex flex-wrap gap-1">
            {options.map(({ id, label: name, hex }) => (
                <button
                    key={id}
                    onClick={() => onChange(id)}
                    aria-label={name}
                    aria-pressed={value === id}
                    title={name}
                    className="flex h-11 w-11 items-center justify-center rounded-full"
                >
                    <span
                        className={`h-8 w-8 rounded-full border border-white/20 transition ${value === id ? "ring-2 ring-brand-400 ring-offset-2 ring-offset-ink-900" : "hover:scale-110"}`}
                        style={{ backgroundColor: hex }}
                    />
                </button>
            ))}
        </div>
    </fieldset>
);

export const ItemGrid = ({ children }) => (
    <div className="grid grid-cols-3 gap-2.5 min-[480px]:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">{children}</div>
);

/** Tarjeta de un objeto. `footer` es lo que va debajo del nombre (precio, estado...). */
export const ItemCard = ({ item, avatar, selected, worn, locked, footer, onClick }) => (
    <button
        onClick={onClick}
        aria-pressed={selected}
        className={`panel relative flex flex-col items-center p-2 text-center transition hover:!border-white/20 active:scale-[0.97]
            ${selected ? "!border-brand-400 !bg-brand-400/10" : ""}`}
    >
        {worn && (
            <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-400 text-ink-950">
                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-label="Puesto" />
            </span>
        )}
        {locked && <Lock className="absolute right-2 top-2 h-4 w-4 text-slate-400" aria-label="Bloqueado" />}
        <ItemThumb item={item} avatar={avatar} className={`aspect-square w-full ${locked ? "opacity-60" : ""}`} />
        <span className="mt-1 text-[13px] font-semibold leading-tight text-white">{item.name}</span>
        {footer && <span className="mt-auto pt-1 text-xs text-slate-400">{footer}</span>}
    </button>
);
