import { Zap } from "lucide-react";
import ProgressBar from "./ui/ProgressBar";
import { CATEGORY_CONFIG } from "../utils/constants";
import { categoryAccent } from "../utils/theme";
import { calculateProgressToNextLevel, getNextLevelXp, getRankTitle } from "../utils/gameMechanics";

const CategoryCard = ({ categoryKey, category }) => {
    const config = CATEGORY_CONFIG[categoryKey];
    const Icon = config?.icon || Zap;
    const label = config?.label || category.label;
    const nextLevelXp = getNextLevelXp(category.level);

    return (
        <article className="panel panel-accent flex flex-col p-4" style={categoryAccent(categoryKey)}>
            <div className="flex items-start justify-between">
                <div className="accent-tile h-11 w-11">
                    <Icon className="h-5 w-5" />
                </div>
                <span className="font-display text-3xl font-bold leading-none text-white" aria-label={`Nivel ${category.level}`}>
                    {category.level}
                </span>
            </div>

            <h3 className="mt-3 font-display text-lg font-bold leading-tight text-white">{label}</h3>
            <p className="mb-3 text-sm text-accent">{getRankTitle(category.level)}</p>

            <div className="mt-auto">
                <ProgressBar
                    value={calculateProgressToNextLevel(category.xp, category.level)}
                    label={`Progreso en ${label}`}
                />
                <p className="mt-2 text-xs text-slate-400">
                    <span className="font-semibold text-slate-200">{category.xp}</span>
                    {nextLevelXp ? ` / ${nextLevelXp} XP` : " XP · Nivel máximo"}
                </p>
            </div>
        </article>
    );
};

export default CategoryCard;
