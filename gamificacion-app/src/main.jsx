import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { applyTheme, loadStoredTheme } from './utils/appTheme'
import { AuthProvider } from './context/AuthContext'
import { GameProvider } from './context/GameContext'

// Antes de dibujar nada, para no mostrar un instante los colores de otro tema
applyTheme(loadStoredTheme());

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {/* BrowserRouter habilita el sistema de rutas */}
    <BrowserRouter>
      {/* AuthProvider expone el usuario a toda la app */}
      <AuthProvider>
        {/* GameProvider expone el estado del juego a toda la app */}
        <GameProvider>
          <App />
        </GameProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);