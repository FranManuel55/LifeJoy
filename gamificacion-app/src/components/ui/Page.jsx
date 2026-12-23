import { ArrowLeft } from "lucide-react";
import { useGame } from "../../context/GameContext";
import { lifeAccent } from "../../utils/theme";

/** Estructura común de las páginas: luz ambiental, título y ancho máximo. */
const Page = ({ title, subtitle, action, onBack, width = "max-w-4xl", children }) => {
    const { gameState } = useGame();

    return (
        <div className="relative min-h-screen px-4 pb-40 pt-6 md:px-8 md:pt-10">
            <div className="ambient" style={lifeAccent(gameState.life)} aria-hidden="true" />

            <main className={`relative mx-auto ${width} animate-fade-in`}>
                {title && (
                    <header className="mb-6 flex items-start gap-3">
                        {onBack && (
                            <button onClick={onBack} aria-label="Volver" className="icon-btn -ml-2 shrink-0">
                                <ArrowLeft className="h-5 w-5" />
                            </button>
                        )}
                        <div className="min-w-0 flex-1">
                            <h1 className="font-display text-3xl font-bold leading-tight text-white">{title}</h1>
                            {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
                        </div>
                        {action}
                    </header>
                )}
                {children}
            </main>
        </div>
    );
};

export default Page;
