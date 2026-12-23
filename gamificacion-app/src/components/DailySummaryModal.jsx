import { useEffect } from "react";
import { Flame, HeartCrack, ShieldCheck } from "lucide-react";
import canvasConfetti from 'canvas-confetti';
import Modal from "./ui/Modal";
import { CoinAmount } from "./avatar/parts";

const formatDate = (dateKey) => {
    const [y, m, d] = dateKey.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
};

const DailySummaryModal = ({ report, onClose }) => {
    useEffect(() => {
        if (report && report.missedCount === 0) {
            canvasConfetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                zIndex: 70,
                disableForReducedMotion: true
            });
        }
    }, [report]);

    if (!report) return null;

    const isPerfect = report.missedCount === 0;
    const title = isPerfect ? "¡Día perfecto!" : "Reporte de daño";
    const Icon = isPerfect ? ShieldCheck : HeartCrack;

    return (
        <Modal label={title} onClose={onClose} style={{ "--accent": isPerfect ? "52 211 153" : "248 75 75" }}>
            <div className="panel-accent p-7 text-center">
                <div className="accent-tile mx-auto h-16 w-16">
                    <Icon className="h-8 w-8" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold text-white">{title}</h2>
                <p className="mt-1 text-sm text-slate-400">Desde el {formatDate(report.date)}</p>

                {isPerfect ? (
                    <div className="my-6">
                        <p className="text-slate-200">Cumpliste todas tus misiones diarias y no perdiste vida.</p>
                        <p className="mt-4 flex items-center justify-center gap-2 font-display text-xl font-bold text-brand-400">
                            <Flame className="h-6 w-6 fill-current" />
                            Racha de {report.streak} {report.streak === 1 ? "día" : "días"}
                        </p>
                        {report.streakBonus > 0 && (
                            <p className="mt-1 font-display text-xl font-bold text-emerald-400">+{report.streakBonus} de vida</p>
                        )}
                        {report.streakCoins > 0 && (
                            <p className="mt-1"><CoinAmount value={`+${report.streakCoins}`} className="text-xl" /></p>
                        )}
                    </div>
                ) : (
                    <div className="my-6">
                        <p className="font-display text-7xl font-bold leading-none text-accent">−{report.damage}</p>
                        <p className="mt-2 text-sm text-slate-400">
                            puntos de vida{report.xpLost > 0 && ` y −${report.xpLost} XP`}
                        </p>
                        <p className="mt-5 text-slate-200">
                            Olvidaste {report.missedCount} {report.missedCount === 1 ? "misión" : "misiones"}.
                            Hoy tienes otra oportunidad.
                        </p>
                    </div>
                )}

                <button onClick={onClose} className="btn btn-lg btn-brand">
                    {isPerfect ? "¡Genial!" : "Continuar"}
                </button>
            </div>
        </Modal>
    );
};

export default DailySummaryModal;
