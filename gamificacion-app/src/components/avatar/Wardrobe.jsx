import { Ban } from "lucide-react";
import { BODIES, CLOTH_COLORS, HAIR_COLORS, SKINS, SLOTS, getItem, getItemColor, getSlot, getSlotItems } from "../../avatar/catalog.js";
import { isOwned } from "../../services/economyService";
import { useGame } from "../../context/GameContext";
import { ItemCard, ItemGrid, Swatches } from "./parts";

export const BODY_TAB = "body";
const TABS = [{ id: BODY_TAB, label: "Cuerpo" }, ...SLOTS];

/** Lo que ya tienes: tocar un objeto lo equipa al instante. */
const Wardrobe = ({ avatar, slotId, onSlotChange, onGoToShop }) => {
    const { gameState, chooseBody, updateLook, equipItem } = useGame();

    return (
        <>
            <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Parte del personaje">
                {TABS.map(({ id, label }) => (
                    <button
                        key={id}
                        onClick={() => onSlotChange(id)}
                        aria-pressed={slotId === id}
                        className={`btn btn-sm shrink-0 ${slotId === id ? "bg-brand-400/15 text-brand-300 ring-1 ring-inset ring-brand-400/50" : "btn-quiet"}`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {slotId === BODY_TAB ? (
                <div className="space-y-6">
                    <fieldset>
                        <legend className="mb-2 text-sm font-semibold text-slate-300">Modelo</legend>
                        <div className="grid grid-cols-2 gap-2.5">
                            {BODIES.map(({ id, label }) => (
                                <button
                                    key={id}
                                    onClick={() => chooseBody(id)}
                                    aria-pressed={avatar.body === id}
                                    className={`btn py-3 ${avatar.body === id ? "bg-brand-400/15 text-brand-300 ring-1 ring-inset ring-brand-400/50" : "btn-quiet"}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </fieldset>
                    <Swatches label="Piel" options={SKINS} value={avatar.skin} onChange={skin => updateLook({ skin })} />
                </div>
            ) : (
                <SlotItems {...{ avatar, slotId, gameState, equipItem, updateLook, onGoToShop }} />
            )}
        </>
    );
};

const SlotItems = ({ avatar, slotId, gameState, equipItem, updateLook, onGoToShop }) => {
    const slot = getSlot(slotId);
    const all = getSlotItems(slotId);
    const owned = all.filter(item => isOwned(gameState, item));
    const worn = getItem(avatar.equipped[slotId]);
    const top = getItem(avatar.equipped.top);

    return (
        <div className="space-y-5">
            {slotId === "hair" && (
                <Swatches label="Color" options={HAIR_COLORS} value={avatar.hairColor} onChange={hairColor => updateLook({ hairColor })} />
            )}
            {worn?.color && (
                <Swatches
                    label={`Color: ${worn.name}`}
                    options={CLOTH_COLORS}
                    value={getItemColor(avatar, worn)}
                    onChange={color => updateLook({ colors: { [worn.id]: color } })}
                />
            )}
            {slotId === "bottom" && top.hidesBottom && (
                <p className="text-sm text-slate-400">{top.name} cubre las piernas. Cambia el torso para ver esta prenda.</p>
            )}

            {owned.length > 0 ? (
                <ItemGrid>
                    {slot.optional && (
                        <button
                            onClick={() => equipItem(slotId, null)}
                            aria-pressed={!worn}
                            className={`panel flex flex-col items-center justify-center gap-2 p-2 text-[13px] font-semibold transition hover:!border-white/20
                                ${worn ? "text-slate-300" : "!border-brand-400 !bg-brand-400/10 text-white"}`}
                        >
                            <Ban className="h-7 w-7 text-slate-500" />
                            Ninguno
                        </button>
                    )}
                    {owned.map(item => (
                        <ItemCard
                            key={item.id}
                            item={item}
                            avatar={avatar}
                            selected={worn?.id === item.id}
                            onClick={() => equipItem(slotId, item.id)}
                        />
                    ))}
                </ItemGrid>
            ) : (
                <p className="text-sm text-slate-400">Todavía no tienes nada para esta parte.</p>
            )}

            {owned.length < all.length && (
                <button onClick={onGoToShop} className="btn btn-quiet w-full py-3">Conseguir más en la tienda</button>
            )}
        </div>
    );
};

export default Wardrobe;
