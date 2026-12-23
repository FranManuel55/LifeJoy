import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Star } from 'lucide-react';
import Modal from './ui/Modal';
import { CATEGORY_CONFIG } from '../utils/constants';
import { categoryAccent, getCategoryHex } from '../utils/theme';
import { getRankTitle } from '../utils/gameMechanics';

const LevelUpModal = ({ data, onClose }) => {
    const { categoryKey, level, label } = data;
    const Icon = CATEGORY_CONFIG[categoryKey]?.icon || Star;

    useEffect(() => {
        const end = Date.now() + 2000;
        const shared = {
            particleCount: 4,
            spread: 55,
            zIndex: 70, // Por encima del modal
            colors: [getCategoryHex(categoryKey), '#fbbf24', '#ffffff'],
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
    }, [categoryKey]);

    return (
        <Modal label={`Nivel ${level} en ${label}`} onClose={onClose} style={categoryAccent(categoryKey)}>
            <div className="panel-accent p-8 text-center">
                <div className="accent-tile mx-auto h-16 w-16">
                    <Icon className="h-8 w-8" />
                </div>
                <p className="mt-5 text-slate-300">Subiste de nivel en {label}</p>
                <p className="mt-2 font-display text-8xl font-bold leading-none text-white">{level}</p>
                <p className="mb-8 mt-3 font-display text-xl font-bold text-accent">{getRankTitle(level)}</p>
                <button onClick={onClose} className="btn btn-lg btn-gold">¡Genial!</button>
            </div>
        </Modal>
    );
};

export default LevelUpModal;
