import { DAMAGE_BY_LEVEL, FREQUENCY_RULES, HEALTH_RULES, getFrequency } from "./gameRules.js";

export const LEVEL_TABLE = [
    { level: 1, minXp: 0, title: "Novato" },
    { level: 2, minXp: 100, title: "Aprendiz" },
    { level: 3, minXp: 250, title: "Iniciado" },
    { level: 4, minXp: 450, title: "Practicante" },
    { level: 5, minXp: 700, title: "Competente" },
    { level: 6, minXp: 1000, title: "Experto" },
    { level: 7, minXp: 1350, title: "Maestro" },
    { level: 8, minXp: 1750, title: "Gran Maestro" },
    { level: 9, minXp: 2200, title: "Leyenda" },
    { level: 10, minXp: 2700, title: "Deidad" },
];

// Rango según el nivel (ver tabla en Project_Context.md)
export const getRankTitle = (level) => LEVEL_TABLE[level - 1]?.title || LEVEL_TABLE[0].title;

// XP total que pide el siguiente nivel, o null si ya es el máximo
export const getNextLevelXp = (level) => LEVEL_TABLE[level]?.minXp ?? null;

// Función 1: Saber qué nivel soy según mi XP total
export const calculateLevelFromXp = (currentXp) => {
    // Buscamos el nivel más alto cuya minXp sea menor o igual a mi XP
    for (let i = LEVEL_TABLE.length - 1; i >= 0; i--) {
        if (currentXp >= LEVEL_TABLE[i].minXp) {
            return LEVEL_TABLE[i].level;
        }
    }
    return 1; // Por defecto nivel 1
};

// Función 2: Calcular progreso (%) hacia el siguiente nivel
export const calculateProgressToNextLevel = (currentXp, currentLevel) => {
    if (currentLevel >= 10) return 100; // Nivel máximo

    const currentLevelData = LEVEL_TABLE[currentLevel - 1];
    const nextLevelData = LEVEL_TABLE[currentLevel];

    // Fórmula: (XP_Actual - Min_Nivel_Actual) / (Min_Siguiente - Min_Nivel_Actual) * 100
    const progress = ((currentXp - currentLevelData.minXp) / (nextLevelData.minXp - currentLevelData.minXp)) * 100;

    return Math.min(100, Math.max(0, progress)); // Aseguramos que esté entre 0 y 100
};

// Función 3: Calcular el daño real de una misión no cumplida.
// Es la misma cuenta si la marcas como fallada o si la olvidas.
export const calculatePenalty = (baseDamage, taskCategory, categoriesState) => {
    const areaLevel = categoriesState[taskCategory]?.level || 1;
    const healthLevel = categoriesState.health?.level || 1;

    const { multiplier } = DAMAGE_BY_LEVEL.find(band => areaLevel <= band.to);
    const fragility = healthLevel <= HEALTH_RULES.fragileUntilLevel ? HEALTH_RULES.fragileMultiplier : 1;

    return Math.ceil(baseDamage * multiplier * fragility);
};

// Daño real de una misión concreta
export const getTaskDamage = (task, categories) => (
    calculatePenalty(task.penalty || FREQUENCY_RULES[getFrequency(task)].penalty, task.category, categories)
);

// Vida que se recupera al completar una misión
export const getLifeReward = (task, categories) => {
    const isStrong = (categories.health?.level || 1) > HEALTH_RULES.fragileUntilLevel;
    return FREQUENCY_RULES[getFrequency(task)].life + (isStrong ? HEALTH_RULES.strongLifeBonus : 0);
};

// Sumar o restar XP a un área, recalculando su nivel. La XP nunca baja de 0.
export const changeXp = (categories, key, amount) => {
    const category = categories[key];
    if (!category) return categories;
    const xp = Math.max(0, category.xp + amount);
    return { ...categories, [key]: { ...category, xp, level: calculateLevelFromXp(xp) } };
};

// --- NUEVAS FUNCIONES DE AGREGACIÓN ---

// Función 4: Calcular XP total sumando todas las categorías
export const calculateTotalXp = (categories) => {
    return Object.values(categories).reduce((sum, cat) => sum + cat.xp, 0);
};

// Función 5: Calcular el nivel global del jugador y su progreso (%) al siguiente.
// Promediamos el nivel "con decimales" de cada área (nivel 2 al 50% = 2.5):
// la parte entera es el nivel global y los decimales son la barra de progreso.
export const calculateGlobalLevel = (categories) => {
    const cats = Object.values(categories);
    if (cats.length === 0) return { level: 1, progress: 0 };

    const sum = cats.reduce((acc, cat) => (
        acc + (cat.level >= 10 ? 10 : cat.level + calculateProgressToNextLevel(cat.xp, cat.level) / 100)
    ), 0);
    const average = sum / cats.length;
    const level = Math.floor(average);

    return { level, progress: level >= 10 ? 100 : Math.floor((average - level) * 100) };
};

// Función 6: Quedarnos solo con las misiones de áreas activas
export const filterActiveTasks = (tasks, categories) => (
    tasks.filter(t => categories[t.category] && categories[t.category].isActive !== false)
);