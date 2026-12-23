import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "./AuthContext";

// Servicios
import { subscribeToGameState, saveGameState, createInitialGameState, resetGameState, applyDailyReset, mergeCategories } from "../services/gameService";
import { processTaskCompletion, processTaskFailure, processRepeatableProgress, undoRepeatableProgress, addTaskToState, editTaskInState, deleteTaskFromState, toggleCategoryInState } from "../services/taskService";
import { checkDailyReset, stampCurrentPeriod } from "../services/dailyResetService";

import { buyItem, chooseBody, equipItem, getPeakLevel, migrateEconomy, updateLook } from "../services/economyService";
import { STARTING_COINS } from "../utils/gameRules";
import { DEFAULT_THEME } from "../utils/appTheme";

// Estado inicial de referencia
const initialState = {
    life: 100,
    level: 1,
    categories: {
        education: { level: 1, xp: 0, label: "Educación", isActive: true },
        health: { level: 1, xp: 0, label: "Salud", isActive: true },
        home: { level: 1, xp: 0, label: "Hogar", isActive: true },
        finances: { level: 1, xp: 0, label: "Finanzas", isActive: true },
        hobbies: { level: 1, xp: 0, label: "Hobbies", isActive: true },
        social: { level: 1, xp: 0, label: "Social", isActive: true },
    },
    tasks: [
        {
            id: 1,
            title: "Leer 10 páginas",
            description: "Leer un libro de desarrollo personal o técnico",
            category: "education",
            reward: 10,
            penalty: 2,
            completed: false,
        },
        {
            id: 2,
            title: "Entrenamiento 30m",
            description: "Hacer ejercicio físico (correr, pesas, yoga)",
            category: "health",
            reward: 20,
            penalty: 5,
            completed: false,
        },
        {
            id: 3,
            title: "Limpiar habitación",
            description: "Mantener el orden en el espacio de trabajo/dormitorio",
            category: "home",
            reward: 15,
            penalty: 3,
            completed: false,
        },
    ],
    history: {},
    streak: 0,
    tutorialSeen: false,
    theme: DEFAULT_THEME,
    // Personaje: null hasta que se elige un modelo
    avatar: null,
    coins: STARTING_COINS,
    inventory: [],
    peakLevels: {},
};

const SAVE_DELAY_MS = 500;
const DAY_CHECK_INTERVAL_MS = 60 * 1000;

// Completa lo guardado en Firestore con los valores por defecto
const hydrateState = (data) => ({
    ...initialState,
    ...migrateEconomy(data),
    categories: mergeCategories(data.categories || {}, initialState.categories)
});

const GameContext = createContext();

export const GameProvider = ({ children }) => {
    const [gameState, setGameState] = useState(initialState);
    const [loadedUid, setLoadedUid] = useState(null);
    const [connectionError, setConnectionError] = useState(false);
    const [levelUpData, setLevelUpData] = useState(null);
    const [dailyReport, setDailyReport] = useState(null);

    const { user } = useAuth();
    const uid = user?.uid;

    // Se calcula en vez de guardarse en un useState: así ya vale true en el
    // mismo render en que aparece el usuario, sin mostrar datos de ejemplo.
    const loadingGame = Boolean(uid) && loadedUid !== uid;

    // stateRef:  siempre el último estado (los listeners ven valores viejos de useState)
    // syncedRef: el último estado que coincide con Firestore
    // Si son distintos, hay cambios sin guardar.
    const stateRef = useRef(gameState);
    const syncedRef = useRef(gameState);
    const canSaveRef = useRef(false); // false hasta cargar la partida, y durante un reset

    // Usar un estado que ya está (o está por quedar) en Firestore
    const applySyncedState = useCallback((state) => {
        stateRef.current = state;
        syncedRef.current = state;
        setGameState(state);
    }, []);

    const saveIfDirty = useCallback(() => {
        if (!uid || !canSaveRef.current || stateRef.current === syncedRef.current) return;

        syncedRef.current = stateRef.current;
        // Si Firestore rechaza el cambio, el listener nos devuelve el dato anterior
        saveGameState(uid, stateRef.current).catch(() => {});
    }, [uid]);

    // =============================================
    // EFECTO 1: Auto-guardado con debounce
    // =============================================
    useEffect(() => {
        stateRef.current = gameState;
        if (gameState === syncedRef.current) return;

        const timeoutId = setTimeout(saveIfDirty, SAVE_DELAY_MS);
        return () => clearTimeout(timeoutId);
    }, [gameState, saveIfDirty]);

    // =============================================
    // EFECTO 2: Suscripción a Firestore y cambio de día
    // =============================================
    useEffect(() => {
        canSaveRef.current = false;
        applySyncedState(initialState);
        setLoadedUid(null);
        setConnectionError(false);
        setDailyReport(null);
        if (!uid) return;

        let cancelled = false;
        let loaded = false;
        let resetting = false;

        const load = (state) => {
            loaded = true;
            canSaveRef.current = true;
            applySyncedState(state);
            setLoadedUid(uid);
            setConnectionError(false);
        };

        const runDailyReset = async (fallbackState) => {
            if (resetting) return;
            saveIfDirty();
            resetting = true;
            canSaveRef.current = false;

            try {
                const result = await applyDailyReset(uid, hydrateState);
                if (cancelled) return;
                if (result) {
                    load(result.state);
                    if (result.report) setDailyReport(result.report);
                }
            } catch (error) {
                console.error("Error en el reset diario (se reintentará):", error);
                if (!cancelled && !loaded) load(fallbackState);
            } finally {
                resetting = false;
                if (!cancelled) {
                    canSaveRef.current = loaded;
                    saveIfDirty();
                }
            }
        };

        const unsubscribe = subscribeToGameState(
            uid,
            (data, { fromCache, hasPendingWrites }) => {
                if (cancelled || hasPendingWrites) return; // Eco de nuestra propia escritura

                if (!data) {
                    // Sin conexión, Firestore responde "no existe". Crear una partida
                    // nueva en ese caso borraría el progreso real al reconectar.
                    if (fromCache) {
                        if (!loaded) setConnectionError(true);
                        return;
                    }
                    createInitialGameState(uid, initialState)
                        .then(newState => { if (!cancelled) load(newState); })
                        .catch(() => { if (!cancelled) setConnectionError(true); });
                    return;
                }

                const incoming = hydrateState(data);
                if (checkDailyReset(incoming)) {
                    runDailyReset(incoming);
                    return;
                }

                // Con cambios locales sin guardar, gana lo local (se guarda enseguida)
                const isDirty = stateRef.current !== syncedRef.current;
                if (resetting || (loaded && isDirty)) return;
                load(incoming);
            },
            () => { if (!cancelled && !loaded) setConnectionError(true); }
        );

        // El día puede cambiar con la app abierta
        const checkDayChange = () => {
            if (loaded && document.visibilityState === "visible" && checkDailyReset(stateRef.current)) {
                runDailyReset(stateRef.current);
            }
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === "hidden") saveIfDirty(); // Pueden cerrar la pestaña
            else checkDayChange();
        };

        const intervalId = setInterval(checkDayChange, DAY_CHECK_INTERVAL_MS);
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            cancelled = true;
            canSaveRef.current = false;
            unsubscribe();
            clearInterval(intervalId);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [uid, applySyncedState, saveIfDirty]);

    // =============================================
    // ACCIONES DEL JUEGO (delegan a servicios)
    // =============================================

    const closeLevelUpModal = () => setLevelUpData(null);

    const toggleTaskCompletion = (taskId, taskCategory, xpReward, lifeReward = 0) => {
        setGameState((prev) => {
            const { newState, levelUp } = processTaskCompletion(
                prev, taskId, taskCategory, xpReward, lifeReward
            );

            // Celebración de level up (con delay para dramatismo)
            if (levelUp) {
                setTimeout(() => setLevelUpData(levelUp), 500);
            }

            return newState;
        });
    };

    const failTask = (taskId) => {
        setGameState((prev) => processTaskFailure(prev, taskId));
    };

    const resetGame = async () => {
        setDailyReport(null);
        // Se pierde el progreso, no las preferencias ni el personaje
        const { tutorialSeen, theme, avatar, coins, inventory } = stateRef.current;
        const peakLevels = Object.fromEntries(
            Object.keys(stateRef.current.categories).map(area => [area, getPeakLevel(stateRef.current, area)])
        );
        const freshState = { ...initialState, tutorialSeen, theme, avatar, coins, inventory, peakLevels };
        applySyncedState(stampCurrentPeriod(freshState));
        if (uid) {
            await resetGameState(uid, freshState);
        }
    };

    const completeTutorial = () => {
        setGameState(prev => ({ ...prev, tutorialSeen: true }));
    };

    const setTheme = (theme) => {
        setGameState(prev => ({ ...prev, theme }));
    };

    const avatarActions = {
        chooseBody: (body) => setGameState(prev => chooseBody(prev, body)),
        updateLook: (changes) => setGameState(prev => updateLook(prev, changes)),
        equipItem: (slotId, itemId) => setGameState(prev => equipItem(prev, slotId, itemId)),
        buyItem: (itemId) => setGameState(prev => buyItem(prev, itemId)),
    };

    const toggleCategory = (categoryId) => {
        setGameState(prev => toggleCategoryInState(prev, categoryId));
    };

    const addMission = (mission) => {
        setGameState(prev => addTaskToState(prev, mission));
    };

    const editMission = (id, updatedMission) => {
        setGameState(prev => editTaskInState(prev, id, updatedMission));
    };

    const deleteMission = (id) => {
        setGameState(prev => deleteTaskFromState(prev, id));
    };

    const incrementRepeatableTask = (taskId) => {
        setGameState((prev) => {
            const { newState, levelUp } = processRepeatableProgress(prev, taskId);

            if (levelUp) {
                setTimeout(() => setLevelUpData(levelUp), 500);
            }

            return newState;
        });
    };

    const decrementRepeatableTask = (taskId) => {
        setGameState((prev) => {
            const { newState } = undoRepeatableProgress(prev, taskId);
            return newState;
        });
    };

    // =============================================
    // PROVIDER
    // =============================================
    return (
        <GameContext.Provider
            value={{
                gameState,
                toggleTaskCompletion,
                failTask,
                resetGame,
                loadingGame,
                connectionError,
                levelUpData,
                closeLevelUpModal,
                toggleCategory,
                completeTutorial,
                setTheme,
                ...avatarActions,
                dailyReport,
                closeDailyReport: () => setDailyReport(null),
                addMission,
                editMission,
                deleteMission,
                incrementRepeatableTask,
                decrementRepeatableTask
            }}
        >
            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => useContext(GameContext);