import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import Modal from './ui/Modal';
import ItemThumb from './avatar/ItemThumb';
import { CoinAmount } from './avatar/parts';
import { getItem } from '../avatar/catalog.js';
import { CATEGORY_CONFIG } from '../utils/constants';
import { useGame } from '../context/GameContext';
import { categoryAccent, getCategoryHex, rgbToHex } from '../utils/theme';
import { getThemeVars } from '../utils/appTheme';
import { getRankTitle } from '../utils/gameMechanics';

const LevelUpModal = ({ data, onClose }) => {
    const { categoryKey, level, label, coins = 0, items = [] } = data;
    const Icon = CATEGORY_CONFIG[categoryKey]?.icon || Star;

    const { gameState } = useGame();
    const brandHex = rgbToHex(getThemeVars(gameState.theme)['--brand-400']);

    useEffect(() => {
        const end = Date.now() + 2000;
        const shared = {
            particleCount: 4,
            spread: 55,
            zIndex: 70, // Por encima del modal
            colors: [getCategoryHex(categoryKey), brandHex, '#ffffff'],
            disableForReducedMotion: true
        };
        let frameId;

        const frame = () => {
            confetti({ ...shared, angle: 60, origin: { x: 0 } });
            confetti({ ...shared, angle: 120, origin: { x: 1 } });
            if (Date.now() < end) frameId = requestAnimationFrame(frame);
        };
        frame();

        return () => cancelAnimationFrame(frameId);
    }, [categoryKey, brandHex]);

    return (
        <Modal label={`Nivel ${level} en ${label}`} onClose={onClose} style={categoryAccent(categoryKey)}>
            <div className="panel-accent p-8 text-center">
                <div className="accent-tile mx-auto h-16 w-16">
                    <Icon className="h-8 w-8" />
                </div>
                <p className="mt-5 text-slate-300">Subiste de nivel en {label}</p>
                <p className="mt-2 font-display text-8xl font-bold leading-none text-white">{level}</p>
                <p className="mt-3 font-display text-xl font-bold text-accent">{getRankTitle(level)}</p>
                {coins > 0 && <p className="mt-4"><CoinAmount value={`+${coins}`} className="text-2xl" /></p>}
                {items.map(id => <UnlockedItem key={id} item={getItem(id)} onClose={onClose} />)}
                <div className="h-8" />
                <button onClick={onClose} className="btn btn-lg btn-brand">¡Genial!</button>
            </div>
        </Modal>
    );
};

/** Objeto exclusivo ganado con este nivel, listo para ponérselo. */
const UnlockedItem = ({ item, onClose }) => {
    const { gameState: { avatar }, equipItem } = useGame();
    const isWorn = avatar?.equipped?.[item.slot] === item.id;

    return (
        <div className="panel mt-5 flex flex-col items-center p-4">
            <ItemThumb item={item} avatar={avatar} className="h-28 w-28" />
            <p className="mt-2 text-sm text-slate-400">Objeto exclusivo</p>
            <p className="mb-3 font-display text-lg font-bold leading-tight text-white">{item.name}</p>
            {avatar ? (
                <button onClick={() => equipItem(item.slot, item.id)} disabled={isWorn} className="btn btn-sm btn-quiet">
                    {isWorn ? "Puesto" : "Ponérmelo"}
                </button>
            ) : (
                <Link to="/avatar" onClick={onClose} className="btn btn-sm btn-quiet">Crear personaje</Link>
            )}
        </div>
    );
};

export default LevelUpModal;
