import { FlaskConical, Palmtree, Shield, Zap } from "lucide-react";
import { SLOTS, getSlotItems } from "../../avatar/catalog.js";
import { isOwned } from "../../services/economyService";
import { useGame } from "../../context/GameContext";
import { CoinAmount, ItemCard, ItemGrid } from "./parts";

const SECTIONS = SLOTS
    .map(slot => ({ ...slot, items: getSlotItems(slot.id).filter(item => item.price) }))
    .filter(({ items }) => items.length > 0);

// Ventajas de juego: todavía no se pueden comprar
const UPCOMING = [
    { title: "Día Libre", text: "Salta las misiones de un día sin penalización.", icon: Palmtree },
    { title: "Escudo Protector", text: "Reduce a la mitad el daño durante 24 horas.", icon: Shield },
    { title: "Poción de Vida", text: "Restaura 15 de vida al instante.", icon: FlaskConical },
    { title: "Multiplicador XP", text: "Duplica la XP ganada durante 24 horas.", icon: Zap },
];

/** Tocar un objeto lo prueba en el personaje; se compra desde el panel del visor. */
const Shop = ({ avatar, selectedId, onSelect }) => {
    const { gameState } = useGame();

    return (
        <div className="space-y-7">
            {SECTIONS.map(({ id, label, items }) => (
                <section key={id}>
                    <h2 className="mb-3 font-display text-lg font-bold text-white">{label}</h2>
                    <ItemGrid>
                        {items.map(item => (
                            <ItemCard
                                key={item.id}
                                item={item}
                                avatar={avatar}
                                selected={selectedId === item.id}
                                worn={avatar.equipped[id] === item.id}
                                footer={isOwned(gameState, item) ? "Ya es tuyo" : <CoinAmount value={item.price} className="text-sm" />}
                                onClick={() => onSelect(item.id)}
                            />
                        ))}
                    </ItemGrid>
                </section>
            ))}

            <section>
                <h2 className="font-display text-lg font-bold text-white">Próximamente</h2>
                <ul className="panel mt-3 divide-y divide-white/[0.06]">
                    {UPCOMING.map(({ title, text, icon: Icon }) => (
                        <li key={title} className="flex items-center gap-4 p-4">
                            <Icon className="h-5 w-5 shrink-0 text-slate-400" />
                            <div>
                                <p className="font-semibold text-slate-200">{title}</p>
                                <p className="text-sm text-slate-400">{text}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
};

export default Shop;
