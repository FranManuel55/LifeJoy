import { Flame, Heart } from "lucide-react";
import RingGauge from "../ui/RingGauge";
import { useLoop } from "../../utils/motion";
import { lifeAccent, isLifeCritical } from "../../utils/theme";
import { FREQUENCY_RULES, MAX_DAMAGE_PER_DAY, MAX_LIFE, STREAK_RULES } from "../../utils/gameRules";

// Los números salen de las reglas reales del juego
const LIFE_STEPS = [
    { change: 0, label: "Empiezas con la vida completa" },
    { change: -MAX_DAMAGE_PER_DAY, label: "Un día muy malo" },
    { change: -MAX_DAMAGE_PER_DAY, label: "Otro más" },
    { change: -MAX_DAMAGE_PER_DAY, label: "En peligro" },
    { change: FREQUENCY_RULES.monthly.life, label: "Misión mensual cumplida" },
    { change: STREAK_RULES.life, label: `Racha de ${STREAK_RULES.days} días` },
    { change: FREQUENCY_RULES.weekly.life, label: "Misión semanal cumplida" },
];

/** La vida baja y se recupera, cambiando de color como en la app. */
export const LifeScene = () => {
    const step = useLoop(LIFE_STEPS.length, 1700, 3);
    const life = LIFE_STEPS.slice(0, step + 1).reduce((sum, s) => sum + s.change, MAX_LIFE);
    const { change, label } = LIFE_STEPS[step];

    return (
        <div className="flex flex-col items-center" style={lifeAccent(life)} aria-hidden="true">
            <RingGauge value={life} size={200} stroke={12}>
                <div className="flex flex-col items-center">
                    <Heart className={`h-12 w-12 fill-accent text-accent transition-colors duration-500 ${isLifeCritical(life) ? "animate-heartbeat" : ""}`} />
                    <span className="mt-1 font-display text-5xl font-bold leading-none text-white">{life}</span>
                </div>
            </RingGauge>
            <p key={step} className="mt-5 flex h-7 animate-fade-in items-center gap-2 text-slate-300">
                {change !== 0 && (
                    <span className={`font-display text-xl font-bold ${change > 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {change > 0 ? "+" : "−"}{Math.abs(change)}
                    </span>
                )}
                {label}
            </p>
        </div>
    );
};

/** Siete llamas que se encienden hasta ganar el premio de la racha. */
export const StreakScene = () => {
    // Un paso extra por día, y tres más para mostrar el premio
    const step = useLoop(STREAK_RULES.days + 4, 550);
    const isComplete = step >= STREAK_RULES.days;

    return (
        <div className="flex flex-col items-center" aria-hidden="true">
            <div className="flex max-w-[17rem] flex-wrap justify-center gap-3">
                {Array.from({ length: STREAK_RULES.days }).map((_, i) => {
                    const isLit = i < step;
                    return (
                        <div
                            key={i}
                            className={`flex h-14 w-14 items-center justify-center rounded-xl ring-1 ring-inset transition-all duration-300
                                ${isLit ? "scale-105 bg-brand-400/20 text-brand-400 ring-brand-400/40" : "bg-white/[0.04] text-slate-600 ring-white/10"}`}
                        >
                            <Flame className={`h-7 w-7 ${isLit ? "fill-current" : ""}`} />
                        </div>
                    );
                })}
            </div>
            <p className={`mt-7 flex items-center gap-2 font-display text-4xl font-bold text-emerald-400 transition-all duration-300 ${isComplete ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}>
                <Heart className="h-8 w-8 fill-current" /> +{STREAK_RULES.life} vida
            </p>
        </div>
    );
};
