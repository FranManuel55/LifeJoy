import { useEffect, useState } from "react";

const cache = new Map();
let queue = Promise.resolve();

const nextFrame = () => new Promise(resolve => setTimeout(resolve, 0));

/** Dibuja de a una imagen, dejando respirar a la página entre una y otra. */
const enqueue = (key, draw, isNeeded) => {
    const job = queue.then(async () => {
        if (cache.has(key) || !isNeeded()) return cache.get(key);
        const snapshots = await import("../../avatar/snapshots.js");
        cache.set(key, draw(snapshots));
        await nextFrame();
        return cache.get(key);
    });
    queue = job.catch(() => {});
    return job;
};

const readStored = (storageKey, key) => {
    try {
        const stored = JSON.parse(localStorage.getItem(storageKey));
        return stored?.key === key ? stored.url : null;
    } catch {
        return null;
    }
};

/**
 * Imagen generada desde los modelos 3D. `key` identifica el contenido.
 * Con `storageKey` la última imagen queda guardada en el dispositivo y no hace
 * falta descargar el motor 3D para volver a mostrarla.
 */
const useSnapshot = (key, draw, storageKey) => {
    const [result, setResult] = useState({ key: null, url: null });

    useEffect(() => {
        const stored = cache.get(key) || (storageKey && readStored(storageKey, key));
        if (stored) {
            setResult({ key, url: stored });
            return;
        }

        let active = true;
        enqueue(key, draw, () => active)
            .then(url => {
                if (!active || !url) return;
                setResult({ key, url });
                if (storageKey) localStorage.setItem(storageKey, JSON.stringify({ key, url }));
            })
            .catch(() => {}); // Sin WebGL o sin espacio: queda el ícono de reemplazo
        return () => { active = false; };
        // draw cambia en cada render, pero key ya describe lo que dibuja
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, storageKey]);

    // Mientras llega la nueva se mantiene la anterior, así no parpadea
    return result.url;
};

export default useSnapshot;
