import { Heart } from "lucide-react";
import RingGauge from "./RingGauge";
import { CATEGORY_CONFIG } from "../../utils/constants";
import { categoryAccent } from "../../utils/theme";

const AREAS = Object.values(CATEGORY_CONFIG);

/** La idea del juego en una imagen: tu vida en el centro, sostenida por sus áreas. */
const LifeOrbit = ({ animated = false }) => (
  <div className="relative h-64 w-64" aria-hidden="true">
    <div className="absolute inset-7 rounded-full border border-dashed border-white/15" />
    <div className="absolute inset-0 flex items-center justify-center">
      <RingGauge value={78} size={112} stroke={7}>
        <Heart className={`h-12 w-12 fill-brand-400 text-brand-400 ${animated ? "animate-heartbeat" : ""}`} />
      </RingGauge>
    </div>
    {AREAS.map(({ id, icon: Icon }, i) => {
      const angle = (i / AREAS.length) * 2 * Math.PI - Math.PI / 2;
      return (
        <div
          key={id}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            ...categoryAccent(id),
            left: `${50 + 39 * Math.cos(angle)}%`,
            top: `${50 + 39 * Math.sin(angle)}%`,
          }}
        >
          <div
            className={`rounded-xl bg-ink-950 ${animated ? "animate-pop-in" : ""}`}
            style={animated ? { animationDelay: `${300 + i * 140}ms` } : undefined}
          >
            <div className="accent-tile h-12 w-12">
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </div>
      );
    })}
  </div>
);

export default LifeOrbit;
