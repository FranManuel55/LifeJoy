/**
 * gameRules.js
 * Todas las reglas del juego en un solo lugar. Las usan la lógica, el formulario
 * de misiones y el tutorial: si cambias un número aquí, cambia en toda la app.
 */

export const MAX_LIFE = 100;

// Lo que da y lo que cuesta cada misión (penalty es el daño base, sin multiplicadores)
export const FREQUENCY_RULES = {
    daily: { label: "Diaria", xp: 10, life: 1, coins: 5, penalty: 2 },
    weekly: { label: "Semanal", xp: 40, life: 3, coins: 20, penalty: 8 },
    monthly: { label: "Mensual", xp: 150, life: 8, coins: 60, penalty: 25 },
};

// El daño depende del nivel del área: los hábitos sólidos protegen
export const DAMAGE_BY_LEVEL = [
    { from: 1, to: 2, multiplier: 1.5, label: "Zona de peligro" },
    { from: 3, to: 4, multiplier: 1.25, label: "Daño alto" },
    { from: 5, to: 6, multiplier: 1, label: "Daño normal" },
    { from: 7, to: 8, multiplier: 0.9, label: "Daño reducido" },
    { from: 9, to: 10, multiplier: 0.75, label: "Maestría" },
];

// La Salud afecta a todo: frágil hasta el nivel 5, fuerte desde el 6
export const HEALTH_RULES = {
    fragileUntilLevel: 5,
    fragileMultiplier: 1.25,
    strongLifeBonus: 1, // Vida extra al completar cualquier misión
};

// Ningún día puede quitar más vida que esto, sumando fallos y olvidos
export const MAX_DAMAGE_PER_DAY = 25;

// Cada 7 días perfectos seguidos se recupera vida y se ganan monedas
export const STREAK_RULES = { days: 7, life: 5, coins: 50 };

// Monedas: con cuántas se empieza, y cuántas da cada nivel nuevo (nivel x valor)
export const STARTING_COINS = 50;
export const LEVEL_UP_COINS = 15;

export const getFrequency = (task) => task.frequency || "daily";
