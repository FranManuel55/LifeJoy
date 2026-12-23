/** index.js: arma personajes completos y objetos sueltos (para las miniaturas). */
import { CLOTH_COLORS, HAIR_COLORS, SKINS, getHex, getItem, getItemColor, resolveAvatar } from "../catalog.js";
import { ACCESSORIES } from "./accessories.js";
import { addBody, createRig } from "./body.js";
import { CLOTHES } from "./clothes.js";
import { HAIR_IDS, addHair } from "./hair.js";

const MODELS = { ...CLOTHES, ...ACCESSORIES };

export const hasModel = (id) => id in MODELS || HAIR_IDS.includes(id);

/** Personaje completo. Devuelve { root, update(segundos) }. */
export const buildAvatar = (rawAvatar) => {
    const avatar = resolveAvatar(rawAvatar);
    const { equipped } = avatar;
    const hairHex = getHex(HAIR_COLORS, avatar.hairColor);
    const rig = createRig(avatar.body);

    addBody(rig, getHex(SKINS, avatar.skin), hairHex);
    addHair(rig, equipped.hair, hairHex, Boolean(equipped.head));

    const hidesBottom = getItem(equipped.top).hidesBottom;
    ["bottom", "top", "shoes", "head", "face", "back", "hand", "pet"].forEach(slot => {
        const item = getItem(equipped[slot]);
        if (!item || (slot === "bottom" && hidesBottom)) return;
        MODELS[item.id](rig, getHex(CLOTH_COLORS, getItemColor(avatar, item)));
    });

    return { root: rig.root, update: createIdle(rig, Boolean(equipped.hand)) };
};

/** Animación de reposo: respira, se balancea y mueve lo que tenga puesto. */
const createIdle = ({ torso, head, arms, animations }, isHolding) => {
    const rest = arms.map(({ upper }) => upper.rotation.z);
    return (t) => {
        const breath = Math.sin(t * 1.7);
        torso.position.y = breath * 0.006;
        torso.rotation.z = Math.sin(t * 0.85) * 0.014;
        head.rotation.set(Math.sin(t * 0.9) * 0.025, Math.sin(t * 0.55) * 0.07, Math.sin(t * 0.7) * 0.022);
        arms.forEach(({ upper, side }, i) => {
            if (isHolding && i === 0) return;
            upper.rotation.z = rest[i] + side * (0.02 + breath * 0.022);
            upper.rotation.x = Math.sin(t * 0.85 + i * 2) * 0.05;
        });
        animations.forEach(animate => animate(t));
    };
};

/** Un objeto solo, sin personaje. El cabello se muestra sobre una cabeza. */
export const buildItem = (item, { body, skin, hairColor, colors } = {}) => {
    const rig = createRig(body);
    if (item.slot === "hair") {
        const hairHex = getHex(HAIR_COLORS, hairColor);
        addBody(rig, getHex(SKINS, skin), hairHex);
        addHair(rig, item.id, hairHex, false);
        rig.torso.children.filter(child => child !== rig.head).forEach(child => rig.torso.remove(child));
        rig.legs.forEach(({ upper }) => rig.root.remove(upper));
    } else {
        MODELS[item.id](rig, getHex(CLOTH_COLORS, getItemColor({ colors }, item)));
    }
    rig.animations.forEach(animate => animate(0.4));
    return rig.root;
};
