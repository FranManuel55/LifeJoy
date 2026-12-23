import { Check, Plus, RotateCcw, X } from "lucide-react";
import MissionCardShell from "./MissionCardShell";

const RepeatableMissionCard = ({ mission, onIncrement, onDecrement, onFail, onEdit, onDelete }) => {
    const currentCount = mission.currentCount || 0;
    const targetCount = mission.targetCount || 1;

    const segmentColor = mission.failed ? "bg-red-500/60" : mission.completed ? "bg-emerald-500" : "bg-accent";

    const renderActions = () => {
        if (mission.failed) {
            return (
                <button onClick={() => onFail(mission.id)} className="btn btn-sm bg-red-500/15 text-red-300 hover:bg-red-500/25" title="Desmarcar fallo">
                    <RotateCcw className="h-4 w-4" />
                    Fallada
                </button>
            );
        }

        if (mission.completed) {
            return (
                <button onClick={() => onDecrement(mission.id)} className="btn btn-sm bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" title="Desmarcar">
                    <Check className="h-4 w-4" />
                    Hecho
                </button>
            );
        }

        return (
            <>
                {currentCount > 0 && (
                    <button onClick={() => onDecrement(mission.id)} className="btn btn-sm btn-quiet" title="Deshacer progreso" aria-label="Deshacer progreso">
                        <RotateCcw className="h-4 w-4" />
                    </button>
                )}
                <button onClick={() => onFail(mission.id)} className="btn btn-sm btn-quiet hover:!bg-red-500/20 hover:!text-red-300">
                    <X className="h-4 w-4" />
                    Fallar
                </button>
                <button onClick={() => onIncrement(mission.id)} className="btn btn-sm btn-success">
                    <Plus className="h-4 w-4" />
                    Registrar
                </button>
            </>
        );
    };

    return (
        <MissionCardShell mission={mission} onEdit={onEdit} onDelete={onDelete} actions={renderActions()}>
            {/* Un segmento por cada repetición */}
            <div className="mt-3 flex items-center gap-3">
                <div className="flex h-2 flex-1 gap-1" aria-hidden="true">
                    {Array.from({ length: targetCount }).map((_, i) => (
                        <div
                            key={i}
                            className={`flex-1 rounded-full transition-colors duration-300 ${i < currentCount ? segmentColor : "bg-white/10"}`}
                        />
                    ))}
                </div>
                <span className="font-display text-sm font-bold text-white">{currentCount}/{targetCount}</span>
            </div>
        </MissionCardShell>
    );
};

export default RepeatableMissionCard;
