import { useState } from "react";
import { Shirt, Store, Trophy } from "lucide-react";
import Page from "../components/ui/Page";
import AvatarViewer from "../components/avatar/AvatarViewer";
import BodyChooser from "../components/avatar/BodyChooser";
import LevelRewards from "../components/avatar/LevelRewards";
import Shop from "../components/avatar/Shop";
import TryOnBar from "../components/avatar/TryOnBar";
import Wardrobe, { BODY_TAB } from "../components/avatar/Wardrobe";
import { CoinAmount } from "../components/avatar/parts";
import { createAvatar, getItem, getSlot, resolveAvatar } from "../avatar/catalog.js";
import { useGame } from "../context/GameContext";

const TABS = [
    { id: "wardrobe", label: "Armario", icon: Shirt },
    { id: "shop", label: "Tienda", icon: Store },
    { id: "levels", label: "Niveles", icon: Trophy },
];

/** El personaje con un objeto puesto solo para probarlo, sin guardarlo. */
const withTryOn = (avatar, item) => {
    if (!item) return avatar;
    const equipped = { ...avatar.equipped, [item.slot]: item.id };
    // Un vestido taparía la prenda que se está probando
    if (item.slot === "bottom" && getItem(equipped.top).hidesBottom) equipped.top = createAvatar(avatar.body).equipped.top;
    return { ...avatar, equipped };
};

const Avatar = () => {
    const { gameState, chooseBody } = useGame();
    const [tab, setTab] = useState("wardrobe");
    const [slotId, setSlotId] = useState(BODY_TAB);
    const [tryOnId, setTryOnId] = useState(null);

    const balance = (
        <span className="panel flex h-10 items-center px-3.5" aria-label={`Tienes ${gameState.coins} monedas`}>
            <CoinAmount value={gameState.coins} className="text-lg" />
        </span>
    );

    if (!gameState.avatar) {
        return (
            <Page title="Crea tu personaje" subtitle="Elige un modelo para empezar." action={balance}>
                <BodyChooser onChoose={chooseBody} />
            </Page>
        );
    }

    const avatar = resolveAvatar(gameState.avatar);
    const tryOn = getItem(tryOnId);
    const activeSlot = tab === "wardrobe" ? getSlot(slotId) : getSlot(tryOn?.slot);

    const openTab = (id) => {
        setTab(id);
        setTryOnId(null);
    };
    const toggleTryOn = (id) => setTryOnId(current => (current === id ? null : id));

    return (
        <Page title="Personaje" action={balance} width="max-w-6xl">
            <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
                {/* El personaje queda a la vista mientras se recorre la ropa */}
                <div className="sticky top-2 z-20 mb-4 lg:top-6 lg:mb-0">
                    <div className="panel panel-accent overflow-hidden !bg-ink-900" style={{ "--accent": "var(--brand-400)" }}>
                        <AvatarViewer
                            avatar={withTryOn(avatar, tryOn)}
                            focus={activeSlot?.focus}
                            facing={activeSlot?.id === "back" ? "back" : "front"}
                            className="h-[33dvh] min-h-[13rem] lg:h-[calc(100dvh-20rem)] lg:min-h-[26rem]"
                        />
                        {tryOn && <TryOnBar item={tryOn} avatar={avatar} onClose={() => setTryOnId(null)} />}
                    </div>
                </div>

                <div>
                    <div className="panel mb-5 grid grid-cols-3 gap-1 p-1" role="group" aria-label="Secciones">
                        {TABS.map(({ id, label, icon: Icon }) => (
                            <button
                                key={id}
                                onClick={() => openTab(id)}
                                aria-pressed={tab === id}
                                className={`btn py-2.5 text-sm ${tab === id ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"}`}
                            >
                                <Icon className={`h-4 w-4 ${tab === id ? "text-brand-400" : ""}`} />
                                {label}
                            </button>
                        ))}
                    </div>

                    {tab === "wardrobe" && <Wardrobe avatar={avatar} slotId={slotId} onSlotChange={setSlotId} onGoToShop={() => openTab("shop")} />}
                    {tab === "shop" && <Shop avatar={avatar} selectedId={tryOnId} onSelect={toggleTryOn} />}
                    {tab === "levels" && <LevelRewards avatar={avatar} selectedId={tryOnId} onSelect={toggleTryOn} />}
                </div>
            </div>
        </Page>
    );
};

export default Avatar;
