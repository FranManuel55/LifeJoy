import { ITEMS } from "../../avatar/catalog.js";
import { isOwned } from "../../services/economyService";
import { useGame } from "../../context/GameContext";
import { CATEGORY_CONFIG } from "../../utils/constants";
import { categoryAccent } from "../../utils/theme";
import { ItemCard } from "./parts";

/** Premios exclusivos: tres por área, que se ganan subiendo de nivel. */
const LevelRewards = ({ avatar, selectedId, onSelect }) => {
    const { gameState } = useGame();

    return (
        <div className="space-y-4">
            <p className="text-sm text-slate-400">
                No se venden: se ganan subiendo cada área. Una vez ganados son tuyos, aunque después bajes de nivel.
            </p>
            {Object.entries(gameState.categories).map(([area, { label, level }]) => {
                const Icon = CATEGORY_CONFIG[area]?.icon;
                const rewards = ITEMS.filter(item => item.reward?.area === area);
                if (rewards.length === 0) return null;

                return (
                    <section key={area} className="panel panel-accent p-4" style={categoryAccent(area)}>
                        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-white">
                            {Icon && <Icon className="h-5 w-5 text-accent" />}
                            {label}
                            <span className="ml-auto text-sm text-slate-400">Nivel {level}</span>
                        </h2>
                        <div className="grid grid-cols-3 gap-2.5">
                            {rewards.map(item => (
                                <ItemCard
                                    key={item.id}
                                    item={item}
                                    avatar={avatar}
                                    selected={selectedId === item.id}
                                    worn={avatar.equipped[item.slot] === item.id}
                                    locked={!isOwned(gameState, item)}
                                    footer={isOwned(gameState, item) ? "Ya es tuyo" : `Nivel ${item.reward.level}`}
                                    onClick={() => onSelect(item.id)}
                                />
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
};

export default LevelRewards;
