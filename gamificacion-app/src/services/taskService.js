/**
 * taskService.js
 * Servicio que encapsula toda la lógica de negocio para las misiones/tareas.
 * Cada función recibe el estado actual y retorna el nuevo estado (puro, sin side-effects).
 */
import { calculateLevelFromXp, changeXp, getLifeReward, getTaskDamage } from "../utils/gameMechanics.js";
import { MAX_DAMAGE_PER_DAY, MAX_LIFE, getFrequency } from "../utils/gameRules.js";
import { getTodayKey } from "../utils/dates.js";
import { getPayout } from "./economyService.js";

/**
 * Procesa el toggle de completar/desmarcar una tarea.
 * Retorna el nuevo gameState actualizado.
 */
export const processTaskCompletion = (gameState, taskId, taskCategory, xpReward, lifeReward = 0) => {
    const task = gameState.tasks.find(t => t.id === taskId);
    if (!task) return { newState: gameState, levelUp: null };

    const isCompleting = !task.completed;
    let newLife = gameState.life;
    let actualLifeGained = 0;

    // --- LÓGICA DE VIDA ---
    if (isCompleting) {
        const potentialLife = gameState.life + lifeReward;
        newLife = Math.min(100, potentialLife);
        actualLifeGained = newLife - gameState.life;
    } else {
        const lifeToRevert = task.lifeGained !== undefined ? task.lifeGained : lifeReward;
        newLife = Math.max(0, gameState.life - lifeToRevert);
    }

    // --- LÓGICA DE XP ---
    // Al desmarcar revertimos lo que se otorgó en su momento, no los valores
    // actuales: la misión pudo editarse después de completarla.
    const xpCategory = isCompleting ? taskCategory : (task.xpCategory ?? taskCategory);
    const xpChange = isCompleting ? xpReward : -(task.xpGained ?? xpReward);
    const currentCategoryState = gameState.categories[xpCategory];
    const newXp = Math.max(0, currentCategoryState.xp + xpChange);
    const newLevel = calculateLevelFromXp(newXp);

    // --- DETECCIÓN DE LEVEL UP ---
    const payout = isCompleting ? getPayout(gameState, task, taskCategory, newLevel) : null;
    let levelUp = null;
    if (isCompleting && newLevel > currentCategoryState.level) {
        levelUp = {
            categoryKey: taskCategory,
            label: currentCategoryState.label,
            level: newLevel,
            coins: payout.levelCoins,
            items: payout.items
        };
    }

    // --- ACTUALIZAR TAREAS ---
    const newTasks = gameState.tasks.map(t =>
        t.id === taskId ? {
            ...t,
            completed: isCompleting,
            lifeGained: isCompleting ? actualLifeGained : 0,
            xpGained: isCompleting ? xpReward : 0,
            xpCategory,
            ...(isCompleting ? { coinsPaid: true } : {})
        } : t
    );

    const newState = {
        ...gameState,
        ...payout?.changes,
        life: newLife,
        tasks: newTasks,
        categories: {
            ...gameState.categories,
            [xpCategory]: {
                ...currentCategoryState,
                xp: newXp,
                level: newLevel
            }
        }
    };

    return { newState, levelUp };
};

/**
 * Procesa el incremento de progreso en una misión repetible.
 * Cuando currentCount alcanza targetCount, se auto-completa con recompensas.
 * Retorna { newState, levelUp, justCompleted }.
 */
export const processRepeatableProgress = (gameState, taskId) => {
    const task = gameState.tasks.find(t => t.id === taskId);
    if (!task || !task.targetCount) return { newState: gameState, levelUp: null, justCompleted: false };

    // Si ya está completada o fallada, no hacer nada
    if (task.completed || task.failed) return { newState: gameState, levelUp: null, justCompleted: false };

    const newCount = (task.currentCount || 0) + 1;
    const justCompleted = newCount >= task.targetCount;

    let newLife = gameState.life;
    let actualLifeGained = 0;
    let levelUp = null;
    let newXp, newLevel;
    let payout = null;
    const currentCategoryState = gameState.categories[task.category];

    if (justCompleted) {
        // Auto-completar: dar recompensas completas
        const potentialLife = gameState.life + getLifeReward(task, gameState.categories);
        newLife = Math.min(100, potentialLife);
        actualLifeGained = newLife - gameState.life;

        const xpReward = task.reward || 10;
        newXp = Math.max(0, currentCategoryState.xp + xpReward);
        newLevel = calculateLevelFromXp(newXp);

        payout = getPayout(gameState, task, task.category, newLevel);

        if (newLevel > currentCategoryState.level) {
            levelUp = {
                categoryKey: task.category,
                label: currentCategoryState.label,
                level: newLevel,
                coins: payout.levelCoins,
                items: payout.items
            };
        }
    }

    // Actualizar tarea
    const newTasks = gameState.tasks.map(t =>
        t.id === taskId ? {
            ...t,
            currentCount: newCount,
            completed: justCompleted,
            lifeGained: justCompleted ? actualLifeGained : 0,
            ...(justCompleted ? { xpGained: task.reward || 10, xpCategory: task.category, coinsPaid: true } : {})
        } : t
    );

    const newState = {
        ...gameState,
        ...payout?.changes,
        life: newLife,
        tasks: newTasks,
        ...(justCompleted ? {
            categories: {
                ...gameState.categories,
                [task.category]: {
                    ...currentCategoryState,
                    xp: newXp,
                    level: newLevel
                }
            }
        } : {})
    };

    return { newState, levelUp, justCompleted };
};

/**
 * Deshace el progreso en una misión repetible.
 * Resta 1 a currentCount. Si la misión estaba completada, revierte las recompensas.
 */
export const undoRepeatableProgress = (gameState, taskId) => {
    const task = gameState.tasks.find(t => t.id === taskId);
    if (!task || !task.targetCount || (!task.completed && !task.currentCount)) return { newState: gameState };

    if (task.failed) return { newState: gameState };

    const wasCompleted = task.completed;
    const newCount = Math.max(0, (task.currentCount || 0) - 1);

    const xpCategory = wasCompleted ? (task.xpCategory ?? task.category) : task.category;
    const currentCategoryState = gameState.categories[xpCategory];
    let newLife = gameState.life;
    let newXp = currentCategoryState.xp;
    let newLevel = currentCategoryState.level;

    if (wasCompleted) {
        // Revertir recompensas de vida
        const lifeToRevert = task.lifeGained !== undefined ? task.lifeGained : 0;
        newLife = Math.max(0, gameState.life - lifeToRevert);

        // Revertir XP
        const xpToRevert = task.xpGained ?? (task.reward || 10);
        newXp = Math.max(0, currentCategoryState.xp - xpToRevert);
        newLevel = calculateLevelFromXp(newXp);
    }

    const newTasks = gameState.tasks.map(t =>
        t.id === taskId ? {
            ...t,
            currentCount: newCount,
            completed: false,
            lifeGained: 0
        } : t
    );

    const newState = {
        ...gameState,
        life: newLife,
        tasks: newTasks,
        ...(wasCompleted ? {
            categories: {
                ...gameState.categories,
                [xpCategory]: {
                    ...currentCategoryState,
                    xp: newXp,
                    level: newLevel
                }
            }
        } : {})
    };

    return { newState };
};

/** Vida que ya quitaron en un día las misiones marcadas como falladas. */
export const getManualDamage = (tasks, day) => (
    tasks.reduce((sum, t) => sum + (t.failed && t.failedOn === day ? t.lifeLost || 0 : 0), 0)
);

/**
 * Marca una misión como fallada, o la desmarca si ya lo estaba.
 * Fallar quita vida (hasta el tope diario) y la XP que habría dado la misión.
 */
export const processTaskFailure = (gameState, taskId, today = getTodayKey()) => {
    const task = gameState.tasks.find(t => t.id === taskId);
    if (!task) return gameState;

    const updateTask = (changes) => gameState.tasks.map(t => (t.id === taskId ? { ...t, ...changes } : t));

    if (task.failed) {
        return {
            ...gameState,
            life: Math.min(MAX_LIFE, gameState.life + (task.lifeLost || 0)),
            categories: changeXp(gameState.categories, task.xpCategory ?? task.category, task.xpLost || 0),
            tasks: updateTask({ failed: false, completed: false, failedOn: null, lifeLost: 0, xpLost: 0 })
        };
    }

    const remainingToday = Math.max(0, MAX_DAMAGE_PER_DAY - getManualDamage(gameState.tasks, today));
    const damage = Math.min(getTaskDamage(task, gameState.categories), remainingToday);
    // Guardamos lo que se perdió de verdad, para devolver exactamente eso al desmarcar
    const lifeLost = Math.min(gameState.life, damage);
    const xpLost = Math.min(gameState.categories[task.category].xp, task.reward || 10);

    return {
        ...gameState,
        life: gameState.life - lifeLost,
        categories: changeXp(gameState.categories, task.category, -xpLost),
        tasks: updateTask({ failed: true, completed: true, failedOn: today, lifeLost, xpLost, xpCategory: task.category })
    };
};

/**
 * Agregar una nueva misión al game state.
 * Si tiene targetCount > 1, se inicializa como misión repetible con currentCount = 0.
 */
export const addTaskToState = (gameState, missionData) => {
    const newMission = {
        ...missionData,
        id: Date.now(),
        createdOn: getTodayKey(),
        completed: false,
        failed: false,
        ...(missionData.targetCount && missionData.targetCount > 1
            ? { currentCount: 0 }
            : {})
    };

    return {
        ...gameState,
        tasks: [...gameState.tasks, newMission]
    };
};

/**
 * Editar una misión existente.
 */
export const editTaskInState = (gameState, taskId, updatedData) => {
    return {
        ...gameState,
        tasks: gameState.tasks.map(t =>
            t.id === taskId ? {
                ...t,
                ...updatedData,
                // Al cambiar de frecuencia empieza un período nuevo
                ...(updatedData.frequency && updatedData.frequency !== getFrequency(t) ? { createdOn: getTodayKey() } : {})
            } : t
        )
    };
};

/**
 * Eliminar una misión del game state.
 */
export const deleteTaskFromState = (gameState, taskId) => {
    return {
        ...gameState,
        tasks: gameState.tasks.filter(t => t.id !== taskId)
    };
};

/**
 * Alternar el estado activo/inactivo de una categoría.
 */
export const toggleCategoryInState = (gameState, categoryId) => {
    const currentCat = gameState.categories[categoryId];
    if (!currentCat) return gameState;

    return {
        ...gameState,
        categories: {
            ...gameState.categories,
            [categoryId]: {
                ...currentCat,
                isActive: !currentCat.isActive
            }
        }
    };
};
