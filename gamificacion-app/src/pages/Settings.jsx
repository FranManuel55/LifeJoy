import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpenText, ChevronRight, LogOut, Layers, Palette } from 'lucide-react';
import Page from '../components/ui/Page';
import ThemePicker from '../components/ThemePicker';
import GameGuide from '../components/tutorial/GameGuide';
import Intro from '../components/tutorial/Intro';
import { useGame } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_CONFIG } from '../utils/constants';
import { categoryAccent } from '../utils/theme';

const Settings = () => {
    const navigate = useNavigate();
    const [currentView, setCurrentView] = useState('main');
    const [isIntroOpen, setIsIntroOpen] = useState(false);

    const { gameState, toggleCategory, setTheme } = useGame();
    const { logout } = useAuth();
    const { categories } = gameState;

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
    };

    const goBack = () => {
        if (currentView === 'main') {
            navigate('/');
        } else {
            setCurrentView('main');
        }
    };

    const renderMainMenu = () => (
        <div className="space-y-3">
            <button
                onClick={() => setCurrentView('categories')}
                className="panel flex w-full items-center gap-4 p-4 text-left transition-colors hover:!bg-ink-700"
            >
                <div className="accent-tile h-11 w-11">
                    <Layers className="h-5 w-5" />
                </div>
                <div className="flex-1">
                    <h2 className="font-semibold text-white">Áreas de vida</h2>
                    <p className="text-sm text-slate-400">Elige en cuáles quieres enfocarte</p>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400" />
            </button>

            <button
                onClick={() => setCurrentView('theme')}
                style={{ "--accent": "192 132 252" }}
                className="panel flex w-full items-center gap-4 p-4 text-left transition-colors hover:!bg-ink-700"
            >
                <div className="accent-tile h-11 w-11">
                    <Palette className="h-5 w-5" />
                </div>
                <div className="flex-1">
                    <h2 className="font-semibold text-white">Apariencia</h2>
                    <p className="text-sm text-slate-400">Tema, color principal y fondo</p>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400" />
            </button>

            <button
                onClick={() => setCurrentView('guide')}
                style={{ "--accent": "96 165 250" }}
                className="panel flex w-full items-center gap-4 p-4 text-left transition-colors hover:!bg-ink-700"
            >
                <div className="accent-tile h-11 w-11">
                    <BookOpenText className="h-5 w-5" />
                </div>
                <div className="flex-1">
                    <h2 className="font-semibold text-white">Cómo se juega</h2>
                    <p className="text-sm text-slate-400">Introducción, videos y todas las reglas</p>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400" />
            </button>

            <button
                onClick={handleLogout}
                style={{ "--accent": "248 113 113" }}
                className="panel flex w-full items-center gap-4 p-4 text-left transition-colors hover:!bg-red-950/40"
            >
                <div className="accent-tile h-11 w-11">
                    <LogOut className="h-5 w-5" />
                </div>
                <h2 className="font-semibold text-red-300">Cerrar sesión</h2>
            </button>
        </div>
    );

    const renderCategories = () => (
        <div className="panel divide-y divide-white/[0.06]">
            {Object.entries(categories).map(([key, data]) => {
                const config = CATEGORY_CONFIG[key];
                if (!config) return null;

                const isActive = data.isActive !== false;
                const Icon = config.icon;

                return (
                    <button
                        key={key}
                        role="switch"
                        aria-checked={isActive}
                        onClick={() => toggleCategory(key)}
                        style={categoryAccent(key)}
                        className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-white/[0.03]"
                    >
                        <div className={`accent-tile h-11 w-11 transition-opacity ${isActive ? '' : 'opacity-40'}`}>
                            <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                            <h2 className={`font-semibold ${isActive ? 'text-white' : 'text-slate-400'}`}>{config.label}</h2>
                            <p className="text-sm text-slate-400">{config.description}</p>
                        </div>
                        <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${isActive ? 'bg-accent' : 'bg-white/15'}`}>
                            <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${isActive ? 'translate-x-5' : ''}`} />
                        </span>
                    </button>
                );
            })}
        </div>
    );

    if (isIntroOpen) {
        return <Intro onFinish={() => setIsIntroOpen(false)} finishLabel="Volver a la guía" />;
    }

    const views = {
        main: {
            title: 'Configuración',
            content: renderMainMenu,
        },
        categories: {
            title: 'Áreas de vida',
            subtitle: 'Al desactivar un área se ocultan sus misiones, pero conservas tu progreso.',
            content: renderCategories,
        },
        theme: {
            title: 'Apariencia',
            subtitle: 'Tu tema se guarda en tu cuenta. Los colores de las áreas y de la vida no cambian.',
            content: () => <ThemePicker theme={gameState.theme} onChange={setTheme} />,
        },
        guide: {
            title: 'Cómo se juega',
            content: () => <GameGuide onPlayIntro={() => setIsIntroOpen(true)} />,
        },
    };
    const { title, subtitle, content } = views[currentView];

    return (
        <Page key={currentView} title={title} subtitle={subtitle} onBack={goBack} width="max-w-lg">
            {content()}
        </Page>
    );
};

export default Settings;
