import { WifiOff, RefreshCw } from "lucide-react";

const ConnectionErrorScreen = ({ onLogout }) => (
    <div className="relative flex min-h-screen items-center justify-center p-6">
        <div className="ambient" aria-hidden="true" />
        <main className="panel relative w-full max-w-sm animate-fade-in p-7 text-center">
            <div className="accent-tile mx-auto h-16 w-16">
                <WifiOff className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-white">No pudimos cargar tu partida</h1>
            <p className="mb-6 mt-2 text-slate-400">
                Revisa tu conexión a internet. Tu progreso guardado sigue intacto.
            </p>
            <button onClick={() => window.location.reload()} className="btn btn-lg btn-brand">
                <RefreshCw className="h-5 w-5" />
                Reintentar
            </button>
            <button onClick={onLogout} className="btn btn-sm mt-3 text-slate-400 hover:text-white">
                Cerrar sesión
            </button>
        </main>
    </div>
);

export default ConnectionErrorScreen;
