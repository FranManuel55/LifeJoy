import { Routes, Route, Navigate } from "react-router-dom";
import { useLayoutEffect } from "react";
import { Heart } from "lucide-react";
import DashboardPage from "./pages/DashboardPage";
import Missions from "./pages/Missions";
import Login from "./components/Login";
import { useAuth } from "./context/AuthContext";
import BottomNavbar from "./components/BottomNavbar";
import { useGame } from "./context/GameContext"; // Importamos useGame
import GameOverScreen from "./components/GameOverScreen"; // Importamos GameOver
import LevelUpModal from "./components/LevelUpModal"; // Importamos LevelUpModal
import ConnectionErrorScreen from "./components/ConnectionErrorScreen";
import Intro from "./components/tutorial/Intro";
import { applyTheme } from "./utils/appTheme";
import Settings from "./pages/Settings";
import Calendar from "./pages/Calendar";
import Avatar from "./pages/Avatar";

const App = () => {
  // Obtenemos el usuario y el estado de carga del Auth
  const { user, loading, logout } = useAuth();

  // Obtenemos estado del juego para verificar Game Over
  // Nota: useGame solo funciona dentro de GameProvider, que está en main.jsx
  const { gameState, resetGame, levelUpData, closeLevelUpModal, loadingGame, connectionError, completeTutorial } = useGame();

  // El tema guardado en la cuenta manda, pero solo cuando la partida ya cargó
  const isGameReady = Boolean(user) && !loadingGame;
  useLayoutEffect(() => {
    if (isGameReady) applyTheme(gameState.theme);
  }, [isGameReady, gameState.theme]);

  if (user && loadingGame && connectionError) {
    return <ConnectionErrorScreen onLogout={logout} />;
  }

  // Esperamos la partida en TODAS las páginas, no solo en el Dashboard
  if (loading || loadingGame) {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Cargando">
        <Heart className="h-12 w-12 animate-heartbeat fill-brand-400 text-brand-400" />
      </div>
    );
  }

  // Lógica de Game Over: Solo si hay usuario y vida <= 0
  if (user && gameState.life <= 0) {
    return <GameOverScreen onReset={resetGame} />;
  }

  // Primera vez en el juego: mostramos la introducción antes que nada
  if (user && !gameState.tutorialSeen) {
    return <Intro onFinish={completeTutorial} />;
  }

  return (
    <>
      {/* Modal de Level Up (Overlay) */}
      {levelUpData && (
        <LevelUpModal
          data={levelUpData}
          onClose={closeLevelUpModal}
        />
      )}

      <Routes>
        <Route
          path="/login"
          element={
            // Si ya hay usuario, redirigimos al dashboard
            // El signo ? es un operador ternario que actúa como un if-else
            user ? <Navigate to="/" /> : <Login />
          }
        />

        <Route
          path="/"
          element={
            // Si no hay usuario, volvemos al login
            user ? <DashboardPage /> : <Navigate to="/login" />
          }
        />

        <Route
          path="/missions"
          element={
            // Solo usuarios logueados pueden ver misiones
            user ? <Missions /> : <Navigate to="/login" />
          }
        />

        <Route
          path="/settings"
          element={
            user ? <Settings /> : <Navigate to="/login" />
          }
        />

        <Route
          path="/calendar"
          element={
            user ? <Calendar /> : <Navigate to="/login" />
          }
        />

        <Route
          path="/avatar"
          element={
            user ? <Avatar /> : <Navigate to="/login" />
          }
        />

        {/* La página de Premios pasó a ser la tienda del personaje */}
        <Route path="/rewards" element={<Navigate to="/avatar" replace />} />
      </Routes>
      {user && <BottomNavbar />}
    </>
  );
};

export default App;
