/** Barra de progreso. Usa el color --accent del contenedor, salvo que se pase otro. */
const ProgressBar = ({ value, label, className = "h-2", fill = "bg-accent" }) => (
    <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full overflow-hidden rounded-full bg-black/40 ring-1 ring-inset ring-white/[0.06] ${className}`}
    >
        <div
            className={`h-full rounded-full transition-[width] duration-700 ease-out ${fill}`}
            style={{ width: `${value}%` }}
        />
    </div>
);

export default ProgressBar;
