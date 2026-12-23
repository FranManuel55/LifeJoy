import test from "node:test";
import assert from "node:assert/strict";
import { processTaskCompletion, processRepeatableProgress, undoRepeatableProgress, editTaskInState, processTaskFailure } from "./taskService.js";
import { calculateGlobalLevel, calculatePenalty, getLifeReward } from "../utils/gameMechanics.js";

const makeState = (task) => ({
    life: 50,
    categories: { health: { level: 1, xp: 95 }, home: { level: 1, xp: 20 } },
    tasks: [{ id: 1, category: "health", frequency: "daily", reward: 10, penalty: 2, completed: false, ...task }]
});

test("completar suma XP y vida, y detecta la subida de nivel", () => {
    const { newState, levelUp } = processTaskCompletion(makeState(), 1, "health", 10, 1);
    assert.equal(newState.categories.health.xp, 105);
    assert.equal(newState.life, 51);
    assert.equal(levelUp.level, 2);
});

test("desmarcar una misión editada devuelve la XP original al área original", () => {
    let state = processTaskCompletion(makeState(), 1, "health", 10, 1).newState;
    state = editTaskInState(state, 1, { category: "home", reward: 150 });
    state = processTaskCompletion(state, 1, "home", 150, 8).newState;
    assert.equal(state.categories.health.xp, 95);
    assert.equal(state.categories.home.xp, 20);
    assert.equal(state.life, 50);
});

test("una repetible se completa al llegar al objetivo y se puede deshacer", () => {
    let state = makeState({ targetCount: 2, currentCount: 0 });
    state = processRepeatableProgress(state, 1).newState;
    assert.equal(state.categories.health.xp, 95);
    state = processRepeatableProgress(state, 1).newState;
    assert.equal(state.categories.health.xp, 105);
    state = undoRepeatableProgress(state, 1).newState;
    assert.equal(state.categories.health.xp, 95);
    assert.equal(state.tasks[0].currentCount, 1);
});

test("deshacer una misión convertida en repetible no genera NaN", () => {
    let state = processTaskCompletion(makeState(), 1, "health", 10, 1).newState;
    state = editTaskInState(state, 1, { targetCount: 3 });
    state = undoRepeatableProgress(state, 1).newState;
    assert.equal(state.tasks[0].currentCount, 0);
    assert.equal(state.categories.health.xp, 95);
});

test("fallar quita vida y XP, y desmarcar devuelve ambas", () => {
    const failed = processTaskFailure(makeState(), 1);
    assert.equal(failed.life, 46); // 2 x1.5 (área nivel 1) x1.25 (salud frágil) = 4
    assert.equal(failed.categories.health.xp, 85);

    const restored = processTaskFailure(failed, 1);
    assert.equal(restored.life, 50);
    assert.equal(restored.categories.health.xp, 95);
});

test("fallar puede bajar de nivel, pero desmarcar nunca regala XP", () => {
    const state = makeState({ reward: 150 });
    state.categories.health = { level: 2, xp: 120 };
    const failed = processTaskFailure(state, 1);
    assert.deepEqual(failed.categories.health, { level: 1, xp: 0 });
    assert.equal(processTaskFailure(failed, 1).categories.health.xp, 120);
});

test("con Salud fuerte se recupera más vida y duele menos", () => {
    const weak = { health: { level: 5 }, home: { level: 9 } };
    const strong = { health: { level: 6 }, home: { level: 9 } };
    assert.equal(getLifeReward({ frequency: "weekly" }, weak), 3);
    assert.equal(getLifeReward({ frequency: "weekly" }, strong), 4);
    assert.equal(calculatePenalty(8, "home", weak), 8);
    assert.equal(calculatePenalty(8, "home", strong), 6);
});

test("el nivel global promedia las áreas con su progreso", () => {
    assert.deepEqual(calculateGlobalLevel({ a: { level: 1, xp: 50 }, b: { level: 2, xp: 100 } }), { level: 1, progress: 75 });
    assert.deepEqual(calculateGlobalLevel({ a: { level: 10, xp: 9999 } }), { level: 10, progress: 100 });
});
