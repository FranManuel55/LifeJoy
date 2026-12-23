import { Edit, Trash2, Zap } from "lucide-react";
import { CATEGORY_CONFIG, getCategoryLabel } from "../utils/constants";
import { categoryAccent } from "../utils/theme";
import { FREQUENCY_RULES, getFrequency } from "../utils/gameRules";
import { CoinAmount } from "./avatar/parts";

/**
 * Partes que comparten la misión simple y la repetible: ícono, título,
 * editar/eliminar y recompensa. `children` es el progreso y `actions` los botones.
 */
const MissionCardShell = ({ mission, onEdit, onDelete, actions, children }) => {
    const Icon = CATEGORY_CONFIG[mission.category]?.icon || Zap;
    const isDone = mission.completed && !mission.failed;

    const surface = mission.failed
        ? "!border-red-500/25 !bg-red-950/25"
        : isDone
            ? "!border-emerald-500/25 !bg-emerald-950/25"
            : "panel-accent";

    return (
        <article className={`panel group flex flex-col p-4 transition-colors ${surface}`} style={categoryAccent(mission.category)}>
            <div className="flex items-start gap-3">
                <div className={`accent-tile h-11 w-11 ${mission.completed ? "opacity-60" : ""}`}>
                    <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className={`break-words font-semibold leading-snug ${mission.completed ? "text-slate-400 line-through" : "text-white"}`}>
                        {mission.title}
                    </h3>
                    {mission.description && (
                        <p className="mt-0.5 break-words text-sm text-slate-400">{mission.description}</p>
                    )}
                </div>

                <div className="hover-actions -mr-2 -mt-1 flex">
                    <button onClick={() => onEdit(mission.id)} className="icon-btn" title="Editar" aria-label="Editar misión">
                        <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => onDelete(mission.id)} className="icon-btn hover:!text-red-400" title="Eliminar" aria-label="Eliminar misión">
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {children}

            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                <p className="text-sm text-slate-400">
                    <span className="font-display font-bold text-brand-400">+{mission.reward} XP</span>
                    {!mission.coinsPaid && <CoinAmount value={`+${FREQUENCY_RULES[getFrequency(mission)].coins}`} className="ml-3" />}
                    <span className="hidden min-[430px]:inline"> · {getCategoryLabel(mission.category)}</span>
                </p>
                <div className="ml-auto flex gap-2">{actions}</div>
            </div>
        </article>
    );
};

export default MissionCardShell;
