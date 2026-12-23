import { HeartCrack, RefreshCw } from 'lucide-react';
import RingGauge from './ui/RingGauge';

const GameOverScreen = ({ onReset }) => (
    <div className="relative flex min-h-screen items-center justify-center p-6 text-center" style={{ "--accent": "248 75 75" }}>
        <div className="ambient" aria-hidden="true" />

        <main className="relative flex w-full max-w-sm animate-fade-in flex-col items-center">
            <RingGauge value={0} size={148} stroke={8}>
                <HeartCrack className="h-16 w-16 text-accent" />
            </RingGauge>

            <h1 className="mt-8 font-display text-5xl font-bold text-white">Fin del juego</h1>
            <p className="mt-3 text-lg text-red-300">Has agotado tu energía vital.</p>
            <p className="mb-8 mt-4 text-slate-400">
                Vuelves al nivel 1 en todas las áreas, pero conservas tu personaje, su ropa y tus monedas.
            </p>

            <button onClick={onReset} className="btn btn-lg btn-danger">
                <RefreshCw className="h-5 w-5" />
                Reiniciar viaje
            </button>
        </main>
    </div>
);

export default GameOverScreen;
