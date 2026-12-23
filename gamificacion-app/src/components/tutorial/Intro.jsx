import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import LifeOrbit from "../ui/LifeOrbit";
import TutorialVideo from "./TutorialVideo";
import { LifeScene, StreakScene } from "./scenes";
import { TUTORIAL_VIDEOS } from "./tutorialVideos";
import { MAX_DAMAGE_PER_DAY, STREAK_RULES } from "../../utils/gameRules";

const IntroVideo = ({ video }) => (
    <TutorialVideo {...video} autoPlay className="h-full max-h-[26rem]" />
);

const SLIDES = [
    {
        title: "Tu vida es el juego",
        text: "Seis áreas sostienen tu bienestar. Tu misión es cuidarlas todas, sin descuidar ninguna.",
        visual: <LifeOrbit animated />,
    },
    {
        title: "Cumple misiones",
        text: "Son tus hábitos reales. Al cumplirlas ganas XP para esa área y recuperas vida.",
        visual: <IntroVideo video={TUTORIAL_VIDEOS.complete} />,
    },
    {
        title: "Protege tu vida",
        text: `Fallar u olvidar una misión te quita vida y XP, hasta ${MAX_DAMAGE_PER_DAY} de vida por día. Si llegas a 0, empiezas de nuevo.`,
        visual: <LifeScene />,
    },
    {
        title: "Sube de nivel",
        text: "Cada área llega hasta el nivel 10. Cuanto más alto estés, menos te duelen los fallos.",
        visual: <IntroVideo video={TUTORIAL_VIDEOS.levelUp} />,
    },
    {
        title: "Crea tu personaje",
        text: "Cada misión también te da monedas para su ropa, y al subir de nivel ganas objetos que no se venden.",
        visual: <img src="/tutorial/personajes.webp" alt="Dos personajes con ropa y mascotas" className="max-h-full w-full max-w-sm object-contain" />,
    },
    {
        title: "Mantén la racha",
        text: `Cada ${STREAK_RULES.days} días perfectos seguidos recuperas ${STREAK_RULES.life} de vida.`,
        visual: <StreakScene />,
    },
    {
        title: "Crea tus misiones",
        text: "Empieza con pocas y fáciles. Puedes repasar todo esto cuando quieras en Configuración.",
        visual: <IntroVideo video={TUTORIAL_VIDEOS.create} />,
    },
];

/** Introducción a pantalla completa. Se cierra al terminar o al saltarla. */
const Intro = ({ onFinish, finishLabel = "Empezar a jugar" }) => {
    const [index, setIndex] = useState(0);
    const titleRef = useRef(null);
    const slide = SLIDES[index];
    const isLast = index === SLIDES.length - 1;

    const goBack = () => setIndex(i => Math.max(0, i - 1));
    const goNext = () => (isLast ? onFinish() : setIndex(index + 1));

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") onFinish();
            if (e.key === "ArrowLeft") goBack();
            if (e.key === "ArrowRight" && !isLast) setIndex(index + 1);
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [index, isLast, onFinish]);

    // El lector de pantalla anuncia cada paso al cambiar
    useEffect(() => { titleRef.current.focus(); }, [index]);

    return (
        <div role="dialog" aria-modal="true" aria-label="Introducción a LifeJoy" className="fixed inset-0 z-[70] overflow-y-auto bg-ink-950">
            <div className="ambient" aria-hidden="true" />

            <div className="relative mx-auto flex h-full min-h-[34rem] max-w-md flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
                {/* Avance */}
                <div className="flex h-10 items-center gap-4">
                    <div className="flex flex-1 gap-1.5" role="img" aria-label={`Paso ${index + 1} de ${SLIDES.length}`}>
                        {SLIDES.map((_, i) => (
                            <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= index ? "bg-brand-400" : "bg-white/15"}`} />
                        ))}
                    </div>
                    <button onClick={onFinish} className={`btn btn-sm -mr-3 text-slate-300 hover:text-white ${isLast ? "invisible" : ""}`}>
                        Saltar
                    </button>
                </div>

                <div key={index} className="flex min-h-0 flex-1 animate-fade-in flex-col">
                    <div className="flex min-h-0 flex-1 items-center justify-center py-5">{slide.visual}</div>
                    <div className="min-h-[8.5rem] text-center">
                        <h1 ref={titleRef} tabIndex={-1} className="font-display text-3xl font-bold text-white outline-none">{slide.title}</h1>
                        <p className="mt-3 text-slate-300">{slide.text}</p>
                    </div>
                </div>

                <div className="mt-4 flex gap-3">
                    {index > 0 && (
                        <button onClick={goBack} className="btn btn-quiet w-14 shrink-0" aria-label="Paso anterior">
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                    )}
                    <button onClick={goNext} className="btn btn-lg btn-brand">
                        {isLast ? finishLabel : "Siguiente"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Intro;
