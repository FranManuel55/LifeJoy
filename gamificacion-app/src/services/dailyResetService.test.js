import test from "node:test";
import assert from "node:assert/strict";
import { checkDailyReset, stampCurrentPeriod } from "./dailyResetService.js";
import { processTaskFailure } from "./taskService.js";

// Miércoles 7 de enero de 2026
const WED = "2026-01-07";

// Con todo en nivel 1, el daño base se multiplica por 1.5 x 1.25: 2 -> 4, 8 -> 15
const makeState = (tasks, overrides = {}) => stampCurrentPeriod({
    life: 100,
    categories: { health: { level: 1, xp: 50, isActive: true }, home: { level: 1, xp: 0, isActive: false } },
    tasks,
    history: {},
    ...overrides
}, WED);

const task = (overrides) => ({ id: 1, category: "health", frequency: "daily", reward: 10, penalty: 2, completed: false, ...overrides });

test("el mismo día no hace nada", () => {
    assert.equal(checkDailyReset(makeState([task()]), WED), null);
});

test("si el reloj retrocede no hace nada", () => {
    assert.equal(checkDailyReset(makeState([task()]), "2026-01-06"), null);
});

test("un día nuevo cobra vida y XP por lo pendiente, y reinicia las diarias", () => {
    const state = makeState([task({ id: 1 }), task({ id: 2, completed: true })]);
    const { newState, report } = checkDailyReset(state, "2026-01-08");

    assert.equal(newState.life, 96);
    assert.equal(newState.categories.health.xp, 40);
    assert.ok(newState.tasks.every(t => !t.completed));
    assert.deepEqual(newState.history, { [WED]: { status: "failed", damage: 4, date: WED } });
    assert.deepEqual(report, { damage: 4, xpLost: 10, missedCount: 1, streakBonus: 0, streakCoins: 0, date: WED, streak: 0 });
    assert.equal(checkDailyReset(newState, "2026-01-08"), null);
});

test("olvidar una misión cuesta lo mismo que marcarla como fallada", () => {
    const state = makeState([task()]);
    const forgotten = checkDailyReset(state, "2026-01-08").newState;
    const failed = checkDailyReset(processTaskFailure(state, 1, WED), "2026-01-08").newState;

    assert.equal(forgotten.life, failed.life);
    assert.equal(forgotten.categories.health.xp, failed.categories.health.xp);
    assert.deepEqual(forgotten.history, failed.history);
});

test("los días de ausencia cobran todas las diarias", () => {
    const { newState, report } = checkDailyReset(makeState([task({ completed: true })]), "2026-01-10");
    assert.equal(newState.life, 92); // miércoles cumplido, jueves y viernes ausente
    assert.equal(report.missedCount, 2);
    assert.equal(newState.history[WED].status, "perfect");
    assert.equal(newState.history["2026-01-09"].status, "failed");
});

test("ningún día quita más que el tope, sumando fallos manuales y olvidos", () => {
    const tasks = Array.from({ length: 10 }, (_, i) => task({ id: i + 1 }));
    assert.equal(checkDailyReset(makeState(tasks), "2026-01-08").newState.life, 75);

    let state = makeState(tasks);
    for (const id of [1, 2, 3]) state = processTaskFailure(state, id, WED);
    assert.equal(state.life, 88);
    assert.equal(checkDailyReset(state, "2026-01-08").newState.life, 75);
});

test("un día perfecto suma racha y genera reporte sin daño", () => {
    const { newState, report } = checkDailyReset(makeState([task({ completed: true })], { streak: 2 }), "2026-01-08");
    assert.equal(newState.streak, 3);
    assert.equal(report.damage, 0);
});

test("la racha de 7 días cura vida y un fallo la corta", () => {
    const perfect = checkDailyReset(makeState([task({ completed: true })], { streak: 6, life: 50 }), "2026-01-08");
    assert.equal(perfect.newState.life, 55);
    assert.equal(perfect.report.streakBonus, 5);
    assert.equal(perfect.newState.coins, 50);

    const failed = checkDailyReset(makeState([task()], { streak: 6 }), "2026-01-08");
    assert.equal(failed.newState.streak, 0);
});

test("sin misiones diarias, el día no cuenta ni a favor ni en contra", () => {
    const { newState, report } = checkDailyReset(makeState([], { streak: 4 }), "2026-01-08");
    assert.equal(newState.streak, 4);
    assert.deepEqual(newState.history, {});
    assert.equal(report, null);
});

test("las áreas desactivadas no hacen daño", () => {
    const { newState } = checkDailyReset(makeState([task({ category: "home" })]), "2026-01-08");
    assert.equal(newState.life, 100);
});

test("las semanales vencen el domingo aunque no se abra la app el lunes", () => {
    const state = makeState([task({ frequency: "weekly", penalty: 8, targetCount: 3, currentCount: 2 })]);
    assert.equal(checkDailyReset(state, "2026-01-11").newState.life, 100); // domingo: sigue vigente
    const { newState } = checkDailyReset(state, "2026-01-13"); // martes
    assert.equal(newState.life, 85);
    assert.equal(newState.tasks[0].currentCount, 0);
    assert.equal(newState.history["2026-01-11"].damage, 15);
});

test("cada semana de ausencia se cobra, salvo la que se cumplió", () => {
    const state = makeState([task({ frequency: "weekly", penalty: 8, completed: true })]);
    assert.equal(checkDailyReset(state, "2026-01-12").newState.life, 100);
    assert.equal(checkDailyReset(state, "2026-01-26").newState.life, 70);
});

test("las mensuales vencen al cambiar de mes, con el tope diario", () => {
    const state = makeState([task({ frequency: "monthly", penalty: 25 })]);
    assert.equal(checkDailyReset(state, "2026-01-31").newState.life, 100);
    assert.equal(checkDailyReset(state, "2026-02-01").newState.life, 75);
});

test("una semanal creada a mitad de semana no se cobra hasta la siguiente", () => {
    const state = makeState([task({ frequency: "weekly", penalty: 8, createdOn: WED })]);
    assert.equal(checkDailyReset(state, "2026-01-12").newState.life, 100);
    assert.equal(checkDailyReset(state, "2026-01-19").newState.life, 85);
});

test("la vida nunca baja de 0", () => {
    const { newState, report } = checkDailyReset(makeState([task({ penalty: 30 })], { life: 40 }), "2026-03-20");
    assert.equal(newState.life, 0);
    assert.equal(report.damage, 40);
});

test("las partidas anteriores al arreglo se reinician sin daño", () => {
    const state = makeState([task({ completed: true }), task({ id: 2 })]);
    delete state.resetVersion;
    delete state.lastWeeklyReset;
    delete state.lastMonthlyReset;
    const { newState, report } = checkDailyReset(state, "2026-06-01");
    assert.equal(newState.life, 100);
    assert.equal(report, null);
    assert.ok(newState.tasks.every(t => !t.completed));
    assert.equal(newState.lastLoginDate, "2026-06-01");
});
