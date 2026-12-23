import { Coins, FlaskConical, Lock, Palmtree, Shield, Zap } from 'lucide-react';
import Page from '../components/ui/Page';
import { useGame } from '../context/GameContext';

// Placeholder rewards data — will be connected to real game economy later
const SAMPLE_REWARDS = [
    {
        id: 1,
        title: "Día Libre",
        description: "Salta todas las misiones por un día sin penalización",
        cost: 500,
        icon: Palmtree,
        accent: "52 211 153",
    },
    {
        id: 2,
        title: "Escudo Protector",
        description: "Reduce el daño de fallos a la mitad durante 24h",
        cost: 300,
        icon: Shield,
        accent: "96 165 250",
    },
    {
        id: 3,
        title: "Poción de Vida",
        description: "Restaura +15 de vida instantáneamente",
        cost: 200,
        icon: FlaskConical,
        accent: "251 113 133",
    },
    {
        id: 4,
        title: "Multiplicador XP",
        description: "Duplica la XP ganada durante 24h",
        cost: 750,
        icon: Zap,
        accent: "167 139 250",
    },
];

const Rewards = () => {
    const { gameState } = useGame();
    const { categories } = gameState;

    // Calculate total XP as placeholder "gold" currency
    const totalXp = Object.values(categories).reduce((sum, cat) => sum + (cat.xp || 0), 0);

    return (
        <Page title="Premios">
            <section className="panel panel-accent flex items-center gap-4 p-5">
                <div className="accent-tile h-14 w-14">
                    <Coins className="h-7 w-7" />
                </div>
                <div>
                    <p className="text-sm text-slate-400">Tu oro</p>
                    <p className="font-display text-4xl font-bold leading-none text-gold-400">{totalXp}</p>
                </div>
            </section>

            <h2 className="mt-8 font-display text-xl font-bold text-white">Tienda</h2>
            <p className="mb-4 mt-1 text-sm text-slate-400">
                Abre próximamente. Mientras tanto, gana oro completando misiones.
            </p>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                {SAMPLE_REWARDS.map(({ id, title, description, cost, icon: Icon, accent }) => (
                    <article key={id} className="panel panel-accent flex flex-col p-4" style={{ "--accent": accent }}>
                        <div className="accent-tile h-20 w-full">
                            <Icon className="h-9 w-9" />
                        </div>
                        <h3 className="mt-3 font-display text-lg font-bold leading-tight text-white">{title}</h3>
                        <p className="mb-4 mt-1 text-sm text-slate-400">{description}</p>
                        <p className="mt-auto flex items-center gap-1.5 border-t border-white/[0.07] pt-3 font-display font-bold text-gold-400">
                            <Coins className="h-4 w-4" />
                            {cost}
                            <Lock className="ml-auto h-4 w-4 text-slate-500" aria-label="Bloqueado" />
                        </p>
                    </article>
                ))}
            </div>
        </Page>
    );
};

export default Rewards;
