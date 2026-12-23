import { useState } from 'react';
import { Target, Plus } from 'lucide-react';
import MissionCard from "../components/MissionCard";
import RepeatableMissionCard from "../components/RepeatableMissionCard";
import AddMissionModal from "../components/AddMissionModal";
import Page from "../components/ui/Page";
import ProgressBar from "../components/ui/ProgressBar";
import { useGame } from '../context/GameContext';
import { filterActiveTasks, getLifeReward } from '../utils/gameMechanics';

const GROUPS = [
  { frequency: "daily", label: "Diarias" },
  { frequency: "weekly", label: "Semanales" },
  { frequency: "monthly", label: "Mensuales" },
];

const Missions = () => {
  const { gameState, toggleTaskCompletion, failTask, addMission, editMission, deleteMission, incrementRepeatableTask, decrementRepeatableTask } = useGame();
  const { tasks, categories } = gameState;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [missionToEdit, setMissionToEdit] = useState(null);

  // Filter tasks based on active categories
  const filteredTasks = filterActiveTasks(tasks, categories);

  const handleComplete = (id) => {
    const mission = tasks.find(t => t.id === id);
    if (mission) {
      const lifeReward = getLifeReward(mission, categories);
      toggleTaskCompletion(mission.id, mission.category, mission.reward || 10, lifeReward);
    }
  };

  const handleFail = (id) => {
    failTask(id);
  };

  const handleIncrement = (id) => {
    incrementRepeatableTask(id);
  };

  const handleDecrement = (id) => {
    decrementRepeatableTask(id);
  };

  const handleAddNew = () => {
    setMissionToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (id) => {
    const mission = tasks.find(t => t.id === id);
    if (mission) {
      setMissionToEdit(mission);
      setIsModalOpen(true);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("¿Seguro que quieres eliminar esta misión?")) {
      deleteMission(id);
    }
  };

  const handleSaveMission = (missionData) => {
    if (missionToEdit) {
      editMission(missionToEdit.id, missionData);
    } else {
      addMission(missionData);
    }
  };

  // Helpers para detectar misión repetible
  const isRepeatable = (mission) => mission.targetCount && mission.targetCount > 1;

  // Stats
  const totalMissions = filteredTasks.length;
  // Una misión fallada también tiene completed: true, por eso la excluimos
  const doneTasks = filteredTasks.filter(m => m.completed && !m.failed);
  const completedMissions = doneTasks.length;
  const totalXP = doneTasks.reduce((sum, m) => sum + (m.xpGained ?? m.reward), 0);
  const progressPercent = totalMissions > 0 ? (completedMissions / totalMissions) * 100 : 0;

  const renderMission = (mission) => (
    isRepeatable(mission) ? (
      <RepeatableMissionCard
        key={mission.id}
        mission={mission}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onFail={handleFail}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    ) : (
      <MissionCard
        key={mission.id}
        mission={mission}
        onComplete={handleComplete}
        onFail={handleFail}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    )
  );

  return (
    <Page
      title="Misiones"
      action={
        <button onClick={handleAddNew} className="btn btn-brand min-h-[44px] px-4">
          <Plus className="h-5 w-5" />
          Nueva
        </button>
      }
    >
      {totalMissions === 0 ? (
        <div className="panel flex flex-col items-center p-10 text-center">
          <div className="accent-tile h-16 w-16">
            <Target className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-white">Sin misiones activas</h2>
          <p className="mb-6 mt-1 max-w-xs text-slate-400">
            Crea la primera para empezar a ganar XP y subir de nivel.
          </p>
          <button onClick={handleAddNew} className="btn btn-brand px-5 py-3">Crear misión</button>
        </div>
      ) : (
        <>
          {/* Resumen */}
          <section className="panel p-5">
            <div className="mb-3 flex items-end justify-between">
              <p className="text-sm text-slate-400">
                <span className="mr-2 font-display text-4xl font-bold leading-none text-white">
                  {completedMissions}<span className="text-slate-500">/{totalMissions}</span>
                </span>
                completadas
              </p>
              <p className="font-display text-xl font-bold text-brand-400">+{totalXP} XP</p>
            </div>
            <ProgressBar
              value={progressPercent}
              label="Misiones completadas"
              className="h-2.5"
              fill="bg-gradient-to-r from-brand-500 to-brand-300"
            />
          </section>

          {/* Misiones agrupadas por frecuencia */}
          {GROUPS.map(({ frequency, label }) => {
            const missions = filteredTasks.filter(m => (m.frequency || "daily") === frequency);
            if (missions.length === 0) return null;

            return (
              <section key={frequency} className="mt-7">
                <h2 className="mb-3 font-display text-xl font-bold text-white">{label}</h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {missions.map(renderMission)}
                </div>
              </section>
            );
          })}
        </>
      )}

      <AddMissionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveMission}
        initialData={missionToEdit}
      />
    </Page>
  );
};

export default Missions;
