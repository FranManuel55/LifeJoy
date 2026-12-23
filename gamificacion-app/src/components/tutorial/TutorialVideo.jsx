import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { prefersReducedMotion } from "../../utils/motion";

/**
 * Video corto de la app, sin sonido y en bucle. Tocarlo lo pausa o lo reanuda.
 * Los archivos están en public/tutorial/<name>.mp4 (y .jpg para la portada).
 */
const TutorialVideo = ({ name, description, autoPlay = false, className = "" }) => {
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        // El navegador puede bloquear la reproducción: queda la portada con el botón
        if (autoPlay && !prefersReducedMotion()) videoRef.current.play().catch(() => {});
    }, [autoPlay]);

    const togglePlay = () => {
        const video = videoRef.current;
        if (video.paused) video.play().catch(() => {});
        else video.pause();
    };

    const Icon = isPlaying ? Pause : Play;

    return (
        <button
            type="button"
            onClick={togglePlay}
            aria-label={`${isPlaying ? "Pausar" : "Reproducir"} video: ${description}`}
            className={`group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-ink-900 ring-1 ring-white/15 ${className}`}
        >
            <video
                ref={videoRef}
                src={`/tutorial/${name}.mp4`}
                poster={`/tutorial/${name}.jpg`}
                muted
                loop
                playsInline
                preload={autoPlay ? "auto" : "none"}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="h-full w-full object-cover"
            />
            <span className={`absolute inset-0 flex items-center justify-center bg-ink-950/40 transition-opacity ${isPlaying ? "opacity-0 group-focus-visible:opacity-100" : ""}`}>
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-400 text-ink-950">
                    <Icon className="h-6 w-6 fill-current" />
                </span>
            </span>
        </button>
    );
};

export default TutorialVideo;
