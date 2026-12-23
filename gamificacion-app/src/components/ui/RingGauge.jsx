/** Medidor circular (0-100) que rodea su contenido. Toma el color --accent. */
const RingGauge = ({ value, size, stroke = 4, className = "", children, ...props }) => {
    const radius = (size - stroke) / 2;
    const length = 2 * Math.PI * radius;
    const circle = { cx: size / 2, cy: size / 2, r: radius, fill: "none", strokeWidth: stroke };

    return (
        <div
            className={`relative flex shrink-0 items-center justify-center ${className}`}
            style={{ width: size, height: size }}
            {...props}
        >
            <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden="true">
                <circle {...circle} className="stroke-white/10" />
                {value > 0 && (
                    <circle
                        {...circle}
                        className="stroke-accent transition-[stroke-dashoffset] duration-700 ease-out"
                        strokeLinecap="round"
                        strokeDasharray={length}
                        strokeDashoffset={length * (1 - value / 100)}
                    />
                )}
            </svg>
            {children}
        </div>
    );
};

export default RingGauge;
