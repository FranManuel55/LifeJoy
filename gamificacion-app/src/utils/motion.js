import { useEffect, useState } from "react";

export const prefersReducedMotion = () => (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
);

/**
 * Recorre los pasos 0, 1, 2... de una animación en bucle.
 * Si el sistema pide menos movimiento, muestra directamente `restStep`.
 */
export const useLoop = (stepCount, stepMs, restStep = stepCount - 1) => {
    const [reduced] = useState(prefersReducedMotion);
    const [step, setStep] = useState(reduced ? restStep : 0);

    useEffect(() => {
        if (reduced) return;
        const id = setInterval(() => setStep(s => (s + 1) % stepCount), stepMs);
        return () => clearInterval(id);
    }, [reduced, stepCount, stepMs]);

    return step;
};
