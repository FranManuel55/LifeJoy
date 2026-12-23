import PlayerCard from "./PlayerCard";
import CategoryCard from "./CategoryCard";
import DailySummaryModal from "./DailySummaryModal";
import Page from "./ui/Page";
import { useGame } from "../context/GameContext";

const Dashboard = ({ user, playerData, life, streak, categories, avatar, coins }) => {
  const { dailyReport, closeDailyReport } = useGame();

  return (
    <Page>
      <DailySummaryModal report={dailyReport} onClose={closeDailyReport} />

      <PlayerCard user={user} player={playerData} life={life} streak={streak} avatar={avatar} coins={coins} />

      <h2 className="mb-3 mt-8 font-display text-xl font-bold text-white">Tus áreas</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {Object.entries(categories)
          .filter(([, cat]) => cat.isActive !== false)
          .map(([key, cat]) => (
            <CategoryCard key={key} categoryKey={key} category={cat} />
          ))}
      </div>
    </Page>
  );
};

export default Dashboard;
