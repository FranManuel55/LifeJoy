import Dashboard from "../components/Dashboard";
import { useGame } from "../context/GameContext";
import { useAuth } from "../context/AuthContext";
import {
  calculateTotalXp,
  calculateGlobalLevel
} from "../utils/gameMechanics";

/**
 * PASO FINAL: Conectando todo.
 * El container (Brain) prepara los datos y se los pasa al Presenter (Body).
 */
export default function DashboardPage() {
  const { gameState } = useGame();
  const { user, logout } = useAuth();
  const { life, categories, streak, avatar, coins } = gameState;

  // 1. Calculamos los datos
  const totalXp = calculateTotalXp(categories);
  // OJO: PlayerCard espera "experience" como porcentaje (0-100) para la barra
  const { level, progress } = calculateGlobalLevel(categories);

  // 2. Preparamos el objeto para PlayerCard
  // Nota: PlayerCard usa { player.level, player.experience (%), player.points }
  const playerData = {
    level,
    experience: progress,
    points: totalXp
  };

  // 3. Renderizamos el componente visual limpio
  return (
    <Dashboard
      user={user}
      playerData={playerData}
      life={life}
      streak={streak}
      categories={categories}
      avatar={avatar}
      coins={coins}
      onLogout={logout}
    />
  );
}