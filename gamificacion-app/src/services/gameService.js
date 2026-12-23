/**
 * gameService.js
 * Servicio centralizado para la interacción con Firestore.
 * Maneja la carga, guardado y suscripción del game state.
 */
import { db } from "../firebase/firebaseConfig";
import { doc, setDoc, onSnapshot, getDoc, runTransaction, waitForPendingWrites } from "firebase/firestore";
import { checkDailyReset, stampCurrentPeriod } from "./dailyResetService";

// Referencia al documento del game state del usuario
const getDocRef = (uid) => doc(db, "users", uid, "gamestate", "current");

/**
 * Suscribirse a cambios en tiempo real del game state.
 * Retorna una función unsubscribe para limpiar el listener.
 *
 * onData recibe (data, meta). data es null si el documento no existe.
 *   - meta.fromCache: la respuesta NO viene del servidor (ej: sin conexión)
 *   - meta.hasPendingWrites: es el eco de una escritura nuestra
 */
export const subscribeToGameState = (uid, onData, onError) => {
    const docRef = getDocRef(uid);

    return onSnapshot(docRef, (docSnap) => {
        onData(docSnap.exists() ? docSnap.data() : null, docSnap.metadata);
    }, (error) => {
        console.error("Error escuchando Firestore:", error);
        if (onError) onError(error);
    });
};

/**
 * Guardar el game state completo en Firestore.
 * Usa merge para no sobrescribir campos no enviados.
 */
export const saveGameState = async (uid, gameState) => {
    try {
        const docRef = getDocRef(uid);
        await setDoc(docRef, gameState, { merge: true });
    } catch (error) {
        console.error("Error guardando juego:", error);
        throw error;
    }
};

/**
 * Aplicar el reset de día/semana/mes dentro de una transacción.
 * La transacción lee el dato más reciente del SERVIDOR, así una pestaña que
 * quedó abierta desde ayer no pisa lo que hiciste hoy en otro dispositivo.
 * Retorna { state, report }, o null si no hay partida guardada.
 */
export const applyDailyReset = async (uid, hydrate) => {
    await waitForPendingWrites(db);

    return runTransaction(db, async (transaction) => {
        const docRef = getDocRef(uid);
        const docSnap = await transaction.get(docRef);
        if (!docSnap.exists()) return null;

        const state = hydrate(docSnap.data());
        const result = checkDailyReset(state);
        if (!result) return { state, report: null }; // Ya lo hizo otro dispositivo

        transaction.set(docRef, result.newState, { merge: true });
        return { state: result.newState, report: result.report };
    });
};

/**
 * Crear el game state inicial para un usuario nuevo.
 */
export const createInitialGameState = async (uid, initialState) => {
    try {
        const docRef = getDocRef(uid);
        const newState = stampCurrentPeriod(initialState);
        await setDoc(docRef, newState);
        return newState;
    } catch (error) {
        console.error("Error creando estado inicial:", error);
        throw error;
    }
};

/**
 * Resetear el juego a estado inicial.
 */
export const resetGameState = async (uid, initialState) => {
    try {
        const docRef = getDocRef(uid);
        const newState = stampCurrentPeriod(initialState);
        await setDoc(docRef, newState);
        return newState;
    } catch (error) {
        console.error("Error reseteando juego:", error);
        throw error;
    }
};

/**
 * Obtener los datos del perfil de un jugador por su UID.
 */
export const getPlayerData = async (uid) => {
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) return null;
    return snap.data();
};

/**
 * Mezcla profunda de categorías: fusiona las categorías guardadas
 * en Firestore con las categorías por defecto (initialState).
 * Esto permite agregar nuevas categorías en futuras actualizaciones
 * sin borrar el progreso existente del usuario.
 */
export const mergeCategories = (savedCategories, defaultCategories) => {
    const merged = { ...defaultCategories };

    Object.keys(savedCategories).forEach(key => {
        if (merged[key]) {
            merged[key] = { ...merged[key], ...savedCategories[key] };
        } else {
            merged[key] = savedCategories[key];
        }
    });

    return merged;
};
