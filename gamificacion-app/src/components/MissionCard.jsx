import { Check, RotateCcw, X } from "lucide-react";
import MissionCardShell from "./MissionCardShell";

const MissionCard = ({ mission, onComplete, onFail, onEdit, onDelete }) => {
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
        <button onClick={() => onComplete(mission.id)} className="btn btn-sm bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" title="Desmarcar">
          <Check className="h-4 w-4" />
          Hecho
        </button>
      );
    }

    return (
      <>
        <button onClick={() => onFail(mission.id)} className="btn btn-sm btn-quiet hover:!bg-red-500/20 hover:!text-red-300">
          <X className="h-4 w-4" />
          Fallar
        </button>
        <button onClick={() => onComplete(mission.id)} className="btn btn-sm btn-success">
          <Check className="h-4 w-4" />
          Completar
        </button>
      </>
    );
  };

  return (
    <MissionCardShell mission={mission} onEdit={onEdit} onDelete={onDelete} actions={renderActions()} />
  );
};

export default MissionCard;
