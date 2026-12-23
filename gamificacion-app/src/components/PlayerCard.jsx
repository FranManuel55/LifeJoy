import { useNavigate } from "react-router-dom";
import { Flame, Heart, Settings, Sparkles } from "lucide-react";
import ProgressBar from "./ui/ProgressBar";
import { getRankTitle } from "../utils/gameMechanics";
import { lifeAccent } from "../utils/theme";

const PlayerCard = ({ user, player, life, streak }) => {
  const navigate = useNavigate();

  return (
    <section className="panel panel-accent relative p-5 md:p-7">
      <button
        onClick={() => navigate('/settings')}
        aria-label="Configuración"
        className="icon-btn absolute right-3 top-3"
      >
        <Settings className="h-5 w-5" />
      </button>

      <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-8">
        {/* Identidad */}
        <div className="flex min-w-0 items-center gap-4 pr-10 md:w-72 md:pr-0">
          <div className="relative shrink-0">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-gold-400/60"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-ink-700 font-display text-4xl font-bold text-gold-400 ring-2 ring-gold-400/60">
                {(user.displayName || "?").charAt(0).toUpperCase()}
              </div>
            )}
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-md bg-gold-400 px-2 font-display text-sm font-bold text-ink-950 ring-4 ring-ink-900">
              {player.level}
            </span>
          </div>

          <div className="min-w-0">
            <h1 className="line-clamp-2 font-display text-2xl font-bold leading-tight text-white">
              {user.displayName}
            </h1>
            <p className="mt-1 text-sm font-medium text-gold-400">{getRankTitle(player.level)}</p>
            {streak > 0 && (
              <p className="mt-1 flex items-center gap-1 text-sm text-slate-300">
                <Flame className="h-4 w-4 fill-gold-400 text-gold-400" />
                Racha de {streak} {streak === 1 ? "día" : "días"}
              </p>
            )}
          </div>
        </div>

        {/* Barras de estado */}
        <div className="flex-1 space-y-4 md:pr-10">
          <div style={lifeAccent(life)}>
            <StatHeader icon={Heart} label="Vida" value={`${life} / 100`} />
            <ProgressBar value={life} label="Vida" className="h-3.5" />
          </div>
          <div>
            <StatHeader icon={Sparkles} label={`${player.points} XP en total`} value={`${player.experience}%`} />
            <ProgressBar
              value={player.experience}
              label="Progreso al siguiente nivel"
              className="h-2"
              fill="bg-gradient-to-r from-gold-500 to-gold-300"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

const StatHeader = ({ icon: Icon, label, value }) => (
  <div className="mb-1.5 flex items-center justify-between text-sm">
    <span className="flex items-center gap-1.5 text-slate-300">
      <Icon className="h-4 w-4 text-accent" />
      {label}
    </span>
    <span className="font-display font-bold text-white">{value}</span>
  </div>
);

export default PlayerCard;
