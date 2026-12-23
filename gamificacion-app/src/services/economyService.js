/**
 * economyService.js
 * Monedas, compras, premios por nivel y vestuario del personaje.
 * Funciones puras: reciben el estado y devuelven uno nuevo.
 */
import { ITEMS, createAvatar, getItem, getSlot, resolveAvatar } from "../avatar/catalog.js";
import { FREQUENCY_RULES, LEVEL_UP_COINS, STARTING_COINS, getFrequency } from "../utils/gameRules.js";

/** Nivel más alto alcanzado en un área. Bajar de nivel no quita premios. */
export const getPeakLevel = (state, area) => (
    Math.max(state.peakLevels?.[area] ?? 1, state.categories[area]?.level ?? 1)
);

export const isOwned = (state, item) => {
    if (!item) return false;
    if (item.free) return true;
    if (item.reward) return getPeakLevel(state, item.reward.area) >= item.reward.level;
    return (state.inventory || []).includes(item.id);
};

/**
 * Monedas y premios al completar una misión.
 * Cada misión paga una sola vez por período (coinsPaid), y cada nivel una sola
 * vez en la vida: completar y desmarcar no sirve para sumar monedas.
 */
export const getPayout = (state, task, area, newLevel) => {
    const missionCoins = task.coinsPaid ? 0 : FREQUENCY_RULES[getFrequency(task)].coins;
    const previousPeak = getPeakLevel(state, area);

    let levelCoins = 0;
    for (let level = previousPeak + 1; level <= newLevel; level++) levelCoins += level * LEVEL_UP_COINS;

    const items = ITEMS
        .filter(({ reward }) => reward?.area === area && reward.level > previousPeak && reward.level <= newLevel)
        .map(item => item.id);

    return {
        levelCoins,
        items,
        changes: {
            coins: (state.coins || 0) + missionCoins + levelCoins,
            peakLevels: { ...state.peakLevels, [area]: Math.max(previousPeak, newLevel) }
        }
    };
};

/** Equipar un objeto propio, o quitarlo con itemId = null si el lugar es opcional. */
export const equipItem = (state, slotId, itemId) => {
    if (!state.avatar) return state;
    if (itemId === null) {
        if (!getSlot(slotId)?.optional) return state;
    } else {
        const item = getItem(itemId);
        if (item?.slot !== slotId || !isOwned(state, item)) return state;
    }

    const avatar = resolveAvatar(state.avatar);
    return { ...state, avatar: { ...avatar, equipped: { ...avatar.equipped, [slotId]: itemId } } };
};

/** Comprar un objeto y ponérselo. Sin monedas suficientes no cambia nada. */
export const buyItem = (state, itemId) => {
    const item = getItem(itemId);
    if (!item?.price || isOwned(state, item) || (state.coins || 0) < item.price) return state;

    return equipItem({
        ...state,
        coins: state.coins - item.price,
        inventory: [...(state.inventory || []), item.id]
    }, item.slot, item.id);
};

/** Elegir el modelo. La primera vez crea el personaje; después conserva la ropa. */
export const chooseBody = (state, body) => ({
    ...state,
    avatar: state.avatar ? { ...resolveAvatar(state.avatar), body } : createAvatar(body)
});

/** Cambiar piel, color de cabello o el color de una prenda ({ colors: { id: color } }). */
export const updateLook = (state, { colors, ...changes }) => {
    if (!state.avatar) return state;
    const avatar = resolveAvatar(state.avatar);
    return { ...state, avatar: { ...avatar, ...changes, colors: { ...avatar.colors, ...colors } } };
};

/**
 * Partidas anteriores a las monedas: la pantalla de Premios mostraba la XP total
 * como "Tu oro", así que reciben esa cantidad.
 */
export const migrateEconomy = (state) => {
    if (state.coins !== undefined) return state;
    const areas = Object.entries(state.categories || {});
    const totalXp = areas.reduce((sum, [, area]) => sum + (area.xp || 0), 0);

    return {
        ...state,
        coins: Math.max(STARTING_COINS, totalXp),
        peakLevels: Object.fromEntries(areas.map(([key, area]) => [key, area.level || 1]))
    };
};
