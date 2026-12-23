import { useEffect, useRef, useState } from "react";
import { Heart, RotateCcw, RotateCw } from "lucide-react";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Personaje en 3D. Se gira arrastrando, con las flechas del teclado o con los botones.
 * El motor 3D se descarga recién al abrir esta vista, para que la app cargue rápido.
 */
const AvatarViewer = ({ avatar, focus = "full", facing = "front", label = "Tu personaje", controls = true, className = "" }) => {
    const containerRef = useRef(null);
    const [stage, setStage] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let created = null;

        import("../../avatar/stage.js")
            .then(({ createStage }) => {
                if (cancelled) return;
                created = createStage(containerRef.current, { animate: !prefersReducedMotion(), focus });
                setStage(created);
            })
            .catch((error) => {
                console.error("No se pudo iniciar la vista 3D:", error);
                if (!cancelled) setFailed(true);
            });

        return () => {
            cancelled = true;
            created?.dispose();
            setStage(null);
        };
        // focus solo define la cámara inicial; los cambios los aplica el efecto de abajo
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Reconstruir solo si cambió algo del personaje, no en cada render
    const avatarKey = JSON.stringify(avatar);
    useEffect(() => { stage?.setAvatar(JSON.parse(avatarKey)); }, [stage, avatarKey]);
    useEffect(() => { stage?.setFocus(focus); }, [stage, focus]);
    useEffect(() => { stage?.face(facing); }, [stage, facing]);

    const handleKeyDown = (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        stage?.rotate(e.key === "ArrowLeft" ? -0.5 : 0.5);
    };

    return (
        <div className={`relative ${className}`}>
            <div
                ref={containerRef}
                role="img"
                aria-label={label}
                tabIndex={controls ? 0 : -1}
                onKeyDown={handleKeyDown}
                className={`h-full w-full overflow-hidden rounded-2xl transition-opacity duration-500 ${stage ? "opacity-100" : "opacity-0"}`}
            />

            {!stage && (
                <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-slate-400">
                    {failed
                        ? "Este navegador no puede mostrar el personaje en 3D. Tu ropa y tus monedas siguen guardadas."
                        : <Heart className="h-8 w-8 animate-heartbeat fill-brand-400 text-brand-400" aria-label="Cargando personaje" />}
                </div>
            )}

            {stage && controls && (
                <div className="absolute right-2 top-2 flex flex-col gap-1">
                    <button onClick={() => stage.rotate(-Math.PI / 4)} className="icon-btn" aria-label="Girar a la izquierda">
                        <RotateCcw className="h-5 w-5" />
                    </button>
                    <button onClick={() => stage.rotate(Math.PI / 4)} className="icon-btn" aria-label="Girar a la derecha">
                        <RotateCw className="h-5 w-5" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default AvatarViewer;
