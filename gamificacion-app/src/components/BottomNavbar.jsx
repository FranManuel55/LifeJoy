import { Link, useLocation } from "react-router-dom";
import { Home, Target, Heart, Calendar, PersonStanding } from "lucide-react";
import { useGame } from "../context/GameContext";
import { lifeAccent, isLifeCritical } from "../utils/theme";
import RingGauge from "./ui/RingGauge";

const BottomNavbar = () => {
    const { pathname } = useLocation();
    const { life } = useGame().gameState;

    return (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 bg-gradient-to-t from-ink-950 via-ink-950/80 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-14">
            <nav
                aria-label="Principal"
                className="panel pointer-events-auto relative mx-auto flex h-16 max-w-md items-center !bg-ink-800/95 backdrop-blur"
            >
                <NavItem to="/" icon={Home} label="Inicio" active={pathname === "/"} />
                <NavItem to="/missions" icon={Target} label="Misiones" active={pathname === "/missions"} />

                {/* Medidor de vida */}
                <div className="w-20 shrink-0">
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 rounded-full bg-ink-950 p-1.5" style={lifeAccent(life)}>
                        <RingGauge value={life} size={68} stroke={5} role="img" aria-label={`Vida: ${life} de 100`}>
                            <div className="flex flex-col items-center">
                                <Heart className={`h-5 w-5 fill-accent text-accent ${isLifeCritical(life) ? "animate-heartbeat" : ""}`} />
                                <span className="mt-0.5 font-display text-base font-bold leading-none text-white">{life}</span>
                            </div>
                        </RingGauge>
                    </div>
                </div>

                <NavItem to="/avatar" icon={PersonStanding} label="Personaje" active={pathname === "/avatar"} />
                <NavItem to="/calendar" icon={Calendar} label="Historial" active={pathname === "/calendar"} />
            </nav>
        </div>
    );
};

const NavItem = ({ to, icon: Icon, label, active }) => (
    <Link
        to={to}
        aria-current={active ? "page" : undefined}
        className={`flex h-full flex-1 flex-col items-center justify-center gap-1 rounded-xl transition-colors
            ${active ? "text-brand-400" : "text-slate-400 hover:text-white"}`}
    >
        <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
        <span className="text-[11px] font-semibold">{label}</span>
    </Link>
);

export default BottomNavbar;
