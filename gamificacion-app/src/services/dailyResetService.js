/**
 * dailyResetService.js
 * Servicio que maneja toda la lógica de tiempo:
 * - Detección de cambio de día, semana y mes
 * - Cálculo de daño offline (días sin jugar)
 * - Reset de misiones diarias, semanales y mensuales
 *
 * Son funciones puras: reciben el estado y devuelven uno nuevo.
 */
import { getTodayKey, getNextDay, getWeekStart, getMonthStart, toDateKey } from "../utils/dates.js";
import { changeXp, filterActiveTasks, getTaskDamage } from "../utils/gameMechanics.js";
import { MAX_DAMAGE_PER_DAY, MAX_LIFE, STREAK_RULES, getFrequency } from "../utils/gameRules.js";
import { getManualDamage } from "./taskService.js";

// Las partidas sin esta marca son anteriores al arreglo del reset diario: su
// lastLoginDate quedó congelado, así que su primer reset no aplica daño.
const RESET_VERSION = 1;

// Primer día del período (día, semana o mes) al que pertenece una fecha
const PERIOD_START = { daily: (day) => day, weekly: getWeekStart, monthly: getMonthStart };
const getPeriodStart = (task, day) => PERIOD_START[getFrequency(task)](day);

// Las misiones anteriores a createdOn usan como id la hora en que se crearon
const getCreatedOn = (task) => (
    task.createdOn || (task.id > 1e12 ? toDateKey(new Date(task.id)) : "")
);

/** ¿El período de la misión termina este día sin que se haya cumplido? */
const isMissedOn = (task, day, lastLogin) => {
    const periodStart = getPeriodStart(task, day);
    const nextDay = getNextDay(day);
    if (getPeriodStart(task, nextDay) !== nextDay) return false; // Todavía hay tiempo

    // Una semanal creada un sábado no tuvo su semana completa: no se cobra
    if (getCreatedOn(task) > periodStart) return false;

    // "completed" solo vale para el período en que se jugó por última vez
    const isSamePeriod = periodStart === getPeriodStart(task, lastLogin);
    return !(isSamePeriod && task.completed);
};

const wasFailedOn = (task, day, lastLogin) => (
    task.failed && (task.failedOn ? task.failedOn === day : getFrequency(task) === "daily" && day === lastLogin)
);

/** Marca el estado como "al día" para el día, la semana y el mes actuales. */
export const stampCurrentPeriod = (state, today = getTodayKey()) => ({
    ...state,
    lastLoginDate: today,
    lastWeeklyReset: getWeekStart(today),
    lastMonthlyReset: getMonthStart(today),
    resetVersion: RESET_VERSION
});

const resetTask = (task) => ({
    ...task,
    completed: false,
    failed: false,
    lifeGained: 0,
    lifeLost: 0,
    xpLost: 0,
    failedOn: null,
    coinsPaid: false,
    ...(task.targetCount > 1 ? { currentCount: 0 } : {})
});

/**
 * Verifica si terminó algún período y procesa el reset.
 * Retorna:
 *   - null si no hay nada que hacer
 *   - { newState, report }
 *     - newState: estado con el daño aplicado y las misiones reiniciadas
 *     - report: resumen para mostrar al usuario, o null
 *       { damage, xpLost, missedCount, date, streak, streakBonus, streakCoins }
 */
export const checkDailyReset = (state, today = getTodayKey()) => {
    const lastLogin = state.lastLoginDate || today;
    const isLegacy = !state.resetVersion;

    const ended = {
        daily: lastLogin < today,
        weekly: (state.lastWeeklyReset || getWeekStart(lastLogin)) < getWeekStart(today),
        monthly: (state.lastMonthlyReset || getMonthStart(lastLogin)) < getMonthStart(today)
    };

    if (!isLegacy && !ended.daily && !ended.weekly && !ended.monthly) return null;

    const newState = {
        ...stampCurrentPeriod(state, today),
        tasks: state.tasks.map(t => (ended[getFrequency(t)] ? resetTask(t) : t))
    };

    if (isLegacy) return { newState, report: null };

    // Las misiones de áreas desactivadas no se ven, así que tampoco hacen daño
    const activeTasks = filterActiveTasks(state.tasks, state.categories);
    const hasDailyTasks = activeTasks.some(t => getFrequency(t) === "daily");
    const history = { ...state.history };

    let { life, categories } = state;
    let streak = state.streak || 0;
    let coins = state.coins || 0;
    let isPerfect = false;
    const totals = { damage: 0, xpLost: 0, missedCount: 0, streakBonus: 0, streakCoins: 0 };

    // Cerramos uno por uno los días desde el último login hasta ayer
    for (let day = lastLogin; day < today && life > 0; day = getNextDay(day)) {
        const missed = activeTasks.filter(t => isMissedOn(t, day, lastLogin));
        const failed = activeTasks.filter(t => wasFailedOn(t, day, lastLogin));

        // Lo fallado a mano ya se descontó en su momento, pero cuenta para el tope
        const manualDamage = getManualDamage(state.tasks, day);
        const fullDamage = missed.reduce((sum, t) => sum + getTaskDamage(t, categories), 0);
        const damage = Math.min(life, fullDamage, Math.max(0, MAX_DAMAGE_PER_DAY - manualDamage));
        life -= damage;

        for (const task of missed) {
            const xpBefore = categories[task.category].xp;
            categories = changeXp(categories, task.category, -(task.reward || 10));
            totals.xpLost += xpBefore - categories[task.category].xp;
        }

        totals.damage += damage;
        totals.missedCount += missed.length;
        isPerfect = hasDailyTasks && missed.length === 0 && failed.length === 0;

        if (isPerfect) {
            streak += 1;
            if (streak % STREAK_RULES.days === 0) {
                const healed = Math.min(MAX_LIFE - life, STREAK_RULES.life);
                life += healed;
                totals.streakBonus += healed;
                coins += STREAK_RULES.coins;
                totals.streakCoins += STREAK_RULES.coins;
            }
            history[day] = { status: "perfect", damage: 0, date: day };
        } else if (missed.length > 0 || failed.length > 0) {
            streak = 0;
            history[day] = { status: "failed", damage: damage + manualDamage, date: day };
        }
    }

    return {
        newState: { ...newState, life, categories, streak, coins, history },
        report: totals.missedCount > 0 || isPerfect ? { ...totals, date: lastLogin, streak } : null
    };
};
