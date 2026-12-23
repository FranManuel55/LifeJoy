import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/**
 * Ventana modal. Se dibuja directamente en <body> (portal) para quedar siempre
 * por encima de la barra de navegación. En celular aparece pegada abajo si `sheet`.
 */
const Modal = ({ label, onClose, sheet = false, width = "max-w-sm", style, children }) => {
    const dialogRef = useRef(null);

    useEffect(() => {
        const handleKeyDown = (e) => { if (e.key === "Escape") onClose(); };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        if (!dialogRef.current.contains(document.activeElement)) dialogRef.current.focus();
        return () => { document.body.style.overflow = previousOverflow; };
    }, []);

    return createPortal(
        <div className={`fixed inset-0 z-[60] flex justify-center bg-ink-950/80 backdrop-blur-sm ${sheet ? "items-end sm:items-center sm:p-4" : "items-center p-4"}`}>
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label={label}
                tabIndex={-1}
                style={style}
                className={`panel max-h-[92dvh] w-full overflow-y-auto !bg-ink-900 outline-none animate-pop-in ${width} ${sheet ? "rounded-b-none sm:rounded-b-2xl" : ""}`}
            >
                {children}
            </div>
        </div>,
        document.body
    );
};

export default Modal;
