/**
 * dates.js
 * Helpers de fechas. Trabajamos con claves "YYYY-MM-DD" en hora LOCAL porque
 * se pueden comparar como texto: "2026-01-09" < "2026-01-10".
 */
export const toDateKey = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
};

const fromDateKey = (key) => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
};

export const getTodayKey = () => toDateKey(new Date());

export const getNextDay = (key) => {
    const date = fromDateKey(key);
    date.setDate(date.getDate() + 1);
    return toDateKey(date);
};

/** Lunes de la semana a la que pertenece la fecha. */
export const getWeekStart = (key) => {
    const date = fromDateKey(key);
    const daysSinceMonday = (date.getDay() + 6) % 7; // getDay(): 0=Dom, 1=Lun
    date.setDate(date.getDate() - daysSinceMonday);
    return toDateKey(date);
};

/** Día 1 del mes al que pertenece la fecha. */
export const getMonthStart = (key) => `${key.slice(0, 7)}-01`;
