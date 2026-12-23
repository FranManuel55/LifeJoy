import { X } from "lucide-react";
import { getItem } from "../../avatar/catalog.js";
import { isOwned } from "../../services/economyService";
import { useGame } from "../../context/GameContext";
import { CoinAmount } from "./parts";

/** Qué se está probando y qué se puede hacer: comprar, ponérselo o saber cómo ganarlo. */
const TryOnBar = ({ item, avatar, onClose }) => {
    const { gameState, buyItem, equipItem } = useGame();
    const { coins, categories } = gameState;
    const owned = isOwned(gameState, item);
    const worn = avatar.equipped[item.slot] === item.id;
    const missing = (item.price || 0) - coins;
    const top = getItem(avatar.equipped.top);

    let detail = "Solo de prueba";
    if (worn) detail = "Lo llevas puesto";
    else if (owned) detail = "Ya es tuyo";
    else if (item.reward) detail = `Se gana con ${categories[item.reward.area].label} en nivel ${item.reward.level}`;
    else if (missing > 0) detail = `Te faltan ${missing} monedas`;
    if (item.slot === "bottom" && top.hidesBottom) detail += `. ${top.name} lo cubre`;

    return (
        <div className="flex items-center gap-3 border-t border-white/[0.07] p-3" role="status">
            <div className="min-w-0 flex-1 pl-1">
                <p className="font-semibold leading-tight text-white">{item.name}</p>
                <p className="text-sm leading-snug text-slate-400">{detail}</p>
            </div>
            {!owned && item.price && (
                missing > 0
                    ? <CoinAmount value={item.price} className="px-2 text-slate-400" />
                    : (
                        <button onClick={() => buyItem(item.id)} className="btn btn-brand shrink-0 px-4 py-2.5">
                            Comprar <CoinAmount value={item.price} className="!text-ink-950" />
                        </button>
                    )
            )}
            {owned && !worn && <button onClick={() => equipItem(item.slot, item.id)} className="btn btn-brand shrink-0 px-4 py-2.5">Ponérmelo</button>}
            <button onClick={onClose} className="icon-btn shrink-0" aria-label="Dejar de probar"><X className="h-5 w-5" /></button>
        </div>
    );
};

export default TryOnBar;
