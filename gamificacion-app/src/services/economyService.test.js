import test from "node:test";
import assert from "node:assert/strict";
import { buyItem, chooseBody, equipItem, getPeakLevel, isOwned, migrateEconomy, updateLook } from "./economyService.js";
import { processTaskCompletion, processTaskFailure } from "./taskService.js";
import { ITEMS, SLOTS, getItem, resolveAvatar } from "../avatar/catalog.js";

const makeState = (overrides) => chooseBody({
    life: 50, coins: 100, inventory: [], peakLevels: {},
    categories: { health: { level: 1, xp: 95, label: "Salud" }, home: { level: 1, xp: 0 } },
    tasks: [{ id: 1, category: "health", reward: 10, completed: false }],
    ...overrides
}, "female");

const toggle = (state) => processTaskCompletion(state, 1, "health", 10, 1);

test("completar paga monedas una sola vez por período", () => {
    let state = makeState({ categories: { health: { level: 1, xp: 0 } } });
    for (let i = 0; i < 5; i++) state = toggle(state).newState;
    assert.equal(state.tasks[0].completed, true);
    assert.equal(state.coins, 105);
});

test("subir de nivel da monedas y desbloquea el premio del área, una sola vez", () => {
    const { newState, levelUp } = toggle(makeState());
    assert.equal(newState.coins, 100 + 5 + 30);
    assert.deepEqual(levelUp.items, ["head-sweatband"]);
    assert.ok(isOwned(newState, getItem("head-sweatband")));
    assert.ok(!isOwned(newState, getItem("hand-dumbbell")));

    const again = toggle(toggle(newState).newState);
    assert.equal(again.newState.coins, newState.coins);
    assert.deepEqual(again.levelUp.items, []);
});

test("un salto de varios niveles entrega todos los premios intermedios", () => {
    const state = makeState({ categories: { health: { level: 1, xp: 90 } } });
    const { levelUp } = processTaskCompletion(state, 1, "health", 700, 1);
    assert.equal(levelUp.level, 5);
    assert.deepEqual(levelUp.items, ["head-sweatband", "hand-dumbbell"]);
    assert.equal(levelUp.coins, 15 * (2 + 3 + 4 + 5));
});

test("bajar de nivel no quita los premios ganados", () => {
    let state = makeState({ categories: { health: { level: 2, xp: 100 } }, peakLevels: { health: 2 } });
    state = processTaskFailure(state, 1);
    assert.equal(state.categories.health.level, 1);
    assert.equal(getPeakLevel(state, "health"), 2);
});

test("comprar descuenta, guarda y equipa", () => {
    const state = buyItem(makeState(), "head-cap");
    assert.equal(state.coins, 40);
    assert.equal(state.avatar.equipped.head, "head-cap");
    assert.equal(buyItem(state, "head-cap"), state); // ya es suyo
});

test("no se puede comprar sin monedas, ni comprar premios de nivel", () => {
    const state = makeState();
    assert.equal(buyItem(state, "top-armor"), state);
    assert.equal(buyItem(state, "head-crown"), state);
    assert.equal(buyItem(state, "no-existe"), state);
});

test("solo se equipa lo propio, en su lugar, y no se puede quedar sin ropa", () => {
    const state = makeState();
    assert.equal(equipItem(state, "head", "head-crown"), state);
    assert.equal(equipItem(state, "face", "top-tee"), state);
    assert.equal(equipItem(state, "top", null), state);
    assert.equal(equipItem(buyItem(state, "head-cap"), "head", null).avatar.equipped.head, null);
});

test("cambiar de modelo conserva la ropa y los colores", () => {
    let state = updateLook(buyItem(makeState(), "head-cap"), { skin: "deep", colors: { "head-cap": "blue" } });
    state = chooseBody(state, "male");
    assert.equal(state.avatar.body, "male");
    assert.equal(state.avatar.skin, "deep");
    assert.equal(state.avatar.equipped.head, "head-cap");
    assert.equal(state.avatar.colors["head-cap"], "blue");
});

test("las partidas anteriores reciben el oro que mostraba la app", () => {
    const old = { categories: { health: { level: 4, xp: 500 }, home: { level: 1, xp: 20 } } };
    assert.equal(migrateEconomy(old).coins, 520);
    assert.equal(migrateEconomy(old).peakLevels.health, 4);
    assert.equal(migrateEconomy({ categories: {} }).coins, 50);
    assert.equal(migrateEconomy({ ...old, coins: 3 }).coins, 3);
});

test("el catálogo es coherente", () => {
    assert.equal(new Set(ITEMS.map(i => i.id)).size, ITEMS.length);
    for (const item of ITEMS) {
        assert.ok(SLOTS.some(s => s.id === item.slot), item.id);
        assert.equal([item.free, item.price, item.reward].filter(Boolean).length, 1, item.id);
    }
    for (const area of ["education", "health", "home", "finances", "hobbies", "social"]) {
        assert.deepEqual(ITEMS.filter(i => i.reward?.area === area).map(i => i.reward.level), [2, 5, 10]);
    }
});

test("un personaje con objetos inexistentes se repara", () => {
    const avatar = resolveAvatar({ body: "male", equipped: { top: "xx", head: "xx", shoes: "head-cap" } });
    assert.equal(avatar.equipped.top, "top-tee");
    assert.equal(avatar.equipped.head, null);
    assert.equal(avatar.equipped.shoes, "shoes-sneakers");
});
