import { Flame, HeartCrack, Play, ShieldCheck, Skull } from "lucide-react";
import TutorialVideo from "./TutorialVideo";
import { TUTORIAL_VIDEOS } from "./tutorialVideos";
import { LEVEL_TABLE } from "../../utils/gameMechanics";
import { DAMAGE_BY_LEVEL, FREQUENCY_RULES, HEALTH_RULES, LEVEL_UP_COINS, MAX_DAMAGE_PER_DAY, STREAK_RULES } from "../../utils/gameRules";

const toPercent = (multiplier) => {
    const percent = Math.round((multiplier - 1) * 100);
    if (percent === 0) return "Normal";
    return `${percent > 0 ? "+" : "−"}${Math.abs(percent)}%`;
};

const DEFENSES = [
    {
        icon: ShieldCheck,
        accent: "52 211 153",
        title: "Tope diario",
        text: `Ningún día puede quitarte más de ${MAX_DAMAGE_PER_DAY} de vida, por muchas misiones que falles.`,
    },
    {
        icon: Flame,
        accent: "var(--brand-400)",
        title: "Racha",
        text: `Cada ${STREAK_RULES.days} días perfectos seguidos recuperas ${STREAK_RULES.life} de vida y ganas ${STREAK_RULES.coins} monedas. Fallar u olvidar una misión la reinicia.`,
    },
    {
        icon: HeartCrack,
        accent: "251 113 133",
        title: "La Salud sostiene todo",
        text: `Con Salud en nivel ${HEALTH_RULES.fragileUntilLevel} o menos, todo daño aumenta un ${Math.round((HEALTH_RULES.fragileMultiplier - 1) * 100)}%. Desde el nivel ${HEALTH_RULES.fragileUntilLevel + 1}, cada misión te da ${HEALTH_RULES.strongLifeBonus} de vida extra.`,
    },
    {
        icon: Skull,
        accent: "248 75 75",
        title: "Fin del juego",
        text: "Si tu vida llega a 0, vuelves al nivel 1 en todas las áreas y pierdes tus misiones. Tu personaje, su ropa y tus monedas se conservan.",
    },
];

/** Guía completa del juego. Las tablas salen de gameRules.js. */
const GameGuide = ({ onPlayIntro }) => (
    <div className="space-y-8">
        <button onClick={onPlayIntro} className="btn btn-lg btn-brand">
            <Play className="h-5 w-5 fill-current" />
            Ver la introducción
        </button>

        <Section title="Videos">
            <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
                {Object.values(TUTORIAL_VIDEOS).map(video => (
                    <figure key={video.name} className="w-36 shrink-0 snap-center sm:w-auto">
                        <TutorialVideo name={video.name} description={video.description} className="w-full" />
                        <figcaption className="mt-2 text-sm text-slate-300">{video.title}</figcaption>
                    </figure>
                ))}
            </div>
        </Section>

        <Section title="Misiones" text="Ganas al cumplirlas y pierdes si las fallas u olvidas: cuesta lo mismo. Al fallar también pierdes la XP que habrías ganado.">
            <Table
                head={["Tipo", "XP", "Vida", "Daño base"]}
                rows={Object.entries(FREQUENCY_RULES).map(([key, rule]) => [
                    rule.label,
                    <span key={key} className="text-brand-400">±{rule.xp}</span>,
                    <span key={key} className="text-emerald-400">+{rule.life}</span>,
                    <span key={key} className="text-red-400">−{rule.penalty}</span>,
                ])}
            />
            <p className="mt-3 text-sm text-slate-400">
                Las diarias vencen a medianoche, las semanales el domingo y las mensuales el último día del mes.
                Si creas una semanal o mensual con el período ya empezado, no te hace daño hasta el siguiente.
            </p>
        </Section>

        <Section title="Cuánto duele fallar" text="El daño base cambia según el nivel del área de la misión.">
            <Table
                head={["Nivel del área", "Estado", "Daño"]}
                rows={DAMAGE_BY_LEVEL.map(({ from, to, multiplier, label }) => [`${from} – ${to}`, label, toPercent(multiplier)])}
            />
        </Section>

        <Section title="Lo que te protege y lo que te expone">
            <div className="panel divide-y divide-white/[0.06]">
                {DEFENSES.map(({ icon: Icon, accent, title, text }) => (
                    <div key={title} className="flex gap-4 p-4" style={{ "--accent": accent }}>
                        <div className="accent-tile h-11 w-11"><Icon className="h-5 w-5" /></div>
                        <div>
                            <h3 className="font-semibold text-white">{title}</h3>
                            <p className="mt-0.5 text-sm text-slate-400">{text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </Section>

        <Section title="Monedas y personaje" text="Las monedas compran ropa, accesorios y mascotas para tu personaje.">
            <Table
                head={["Cómo ganarlas", "Monedas"]}
                rows={[
                    ...Object.values(FREQUENCY_RULES).map(rule => [`Misión ${rule.label.toLowerCase()}`, <Coins key={rule.label} value={rule.coins} />]),
                    [`${STREAK_RULES.days} días perfectos seguidos`, <Coins key="streak" value={STREAK_RULES.coins} />],
                    ["Subir de nivel un área", <Coins key="level" value={`${LEVEL_UP_COINS} × nivel`} />],
                ]}
            />
            <p className="mt-3 text-sm text-slate-400">
                Cada misión paga una vez por período y cada nivel una sola vez. En los niveles 2, 5 y 10 de cada
                área ganas además un objeto exclusivo, que conservas aunque después bajes de nivel.
            </p>
        </Section>

        <Section title="Niveles de cada área" text="Si pierdes XP, también puedes bajar de nivel.">
            <Table
                head={["Nivel", "Rango", "XP necesaria"]}
                rows={LEVEL_TABLE.map(({ level, title, minXp }) => [level, title, minXp])}
            />
        </Section>
    </div>
);

const Coins = ({ value }) => <span className="text-brand-400">+{value}</span>;

const Section = ({ title, text, children }) => (
    <section>
        <h2 className="font-display text-xl font-bold text-white">{title}</h2>
        {text && <p className="mt-1 text-sm text-slate-400">{text}</p>}
        <div className="mt-3">{children}</div>
    </section>
);

const Table = ({ head, rows }) => (
    <div className="panel overflow-hidden">
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b border-white/[0.07] text-slate-400">
                    {head.map((cell, i) => (
                        <th key={cell} scope="col" className={`px-4 py-2.5 font-medium ${i === head.length - 1 ? "text-right" : ""}`}>{cell}</th>
                    ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
                {rows.map((cells, r) => (
                    <tr key={r}>
                        {cells.map((cell, i) => (
                            <td key={i} className={`px-4 py-2.5 ${i === 0 ? "font-semibold text-white" : "text-slate-300"} ${i === cells.length - 1 ? "text-right font-display font-bold" : ""}`}>
                                {cell}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default GameGuide;
