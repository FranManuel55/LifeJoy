import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import Page from '../components/ui/Page';
import { useGame } from '../context/GameContext';
import { filterActiveTasks } from '../utils/gameMechanics';

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const DAY_STYLES = {
    perfect: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-inset ring-emerald-500/30',
    failed: 'bg-red-500/15 text-red-300 ring-1 ring-inset ring-red-500/25',
    'in-progress': 'bg-brand-400/15 text-brand-300',
};

const Calendar = () => {
    const { gameState } = useGame();
    const { history = {}, tasks = [], categories } = gameState;

    const [currentDate, setCurrentDate] = useState(new Date());

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const todayKey = new Date().toLocaleDateString("en-CA");

    const getDateKey = (day) => {
        const d = new Date(year, month, day);
        return d.toLocaleDateString("en-CA");
    };

    // Compute today's live status from current tasks
    const todayLiveStatus = useMemo(() => {
        const dailyTasks = filterActiveTasks(tasks, categories)
            .filter(t => t.frequency === 'daily' || !t.frequency);
        if (dailyTasks.length === 0) return null;

        const completedCount = dailyTasks.filter(t => t.completed && !t.failed).length;
        const failedCount = dailyTasks.filter(t => t.failed).length;
        const totalCount = dailyTasks.length;

        // If no tasks have been interacted with yet today, don't show a status
        if (completedCount === 0 && failedCount === 0) return null;

        const allDone = completedCount === totalCount;
        const hasFailures = failedCount > 0;

        return {
            status: allDone && !hasFailures ? 'perfect' : (hasFailures || completedCount > 0) ? 'in-progress' : null,
            completed: completedCount,
            total: totalCount,
            failed: failedCount,
        };
    }, [tasks, categories]);

    // Build effective history: stored history + live today
    const getEffectiveDay = (dateKey) => {
        if (dateKey === todayKey && todayLiveStatus) {
            return {
                status: todayLiveStatus.status === 'perfect' ? 'perfect' : 'in-progress',
                completed: todayLiveStatus.completed,
                total: todayLiveStatus.total,
                failed: todayLiveStatus.failed,
            };
        }
        return history[dateKey] || null;
    };

    let perfectDays = 0;
    let failedDays = 0;

    for (let i = 1; i <= daysInMonth; i++) {
        const key = getDateKey(i);
        const dayData = getEffectiveDay(key);
        if (dayData) {
            if (dayData.status === 'perfect') perfectDays++;
            else if (dayData.status === 'failed') failedDays++;
        }
    }

    // Detalle debajo del número: así se ve también en celular, donde no hay hover
    const renderDetail = (dayData) => {
        if (dayData?.status === 'perfect') return <Check className="h-3.5 w-3.5" strokeWidth={3} aria-label="Día perfecto" />;
        if (dayData?.status === 'in-progress') return `${dayData.completed}/${dayData.total}`;
        if (dayData?.damage > 0) return <span aria-label={`${dayData.damage} de daño`}>−{dayData.damage}</span>;
        return null;
    };

    return (
        <Page title="Historial" width="max-w-2xl">
            <div className="mb-4 grid grid-cols-2 gap-3">
                <Stat value={perfectDays} label={perfectDays === 1 ? "día perfecto" : "días perfectos"} color="text-emerald-400" />
                <Stat value={failedDays} label={failedDays === 1 ? "día con daño" : "días con daño"} color="text-red-400" />
            </div>

            <section className="panel p-3 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                    <button onClick={handlePrevMonth} className="icon-btn" aria-label="Mes anterior">
                        <ChevronLeft />
                    </button>
                    <h2 className="font-display text-xl font-bold text-white">
                        {MONTHS[month]} <span className="text-slate-400">{year}</span>
                    </h2>
                    <button onClick={handleNextMonth} className="icon-btn" aria-label="Mes siguiente">
                        <ChevronRight />
                    </button>
                </div>

                <div className="mb-1 grid grid-cols-7 text-center text-xs font-medium text-slate-400">
                    {DAYS.map(d => <div key={d} className="py-2">{d}</div>)}
                </div>

                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                    {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} />)}

                    {Array.from({ length: daysInMonth }).map((_, i) => {
                        const day = i + 1;
                        const dateKey = getDateKey(day);
                        const dayData = getEffectiveDay(dateKey);
                        const isToday = dateKey === todayKey;
                        const isFuture = dateKey > todayKey;

                        return (
                            <div
                                key={day}
                                aria-current={isToday ? "date" : undefined}
                                className={`flex aspect-square flex-col items-center justify-center rounded-xl
                                    ${DAY_STYLES[dayData?.status] || (isFuture ? 'text-slate-600' : 'bg-white/[0.04] text-slate-400')}
                                    ${isToday ? '!ring-2 !ring-brand-400' : ''}`}
                            >
                                <span className={`font-display text-base font-bold leading-tight ${dayData || isToday ? 'text-white' : ''}`}>
                                    {day}
                                </span>
                                <span className="flex h-4 items-center text-[11px] font-semibold leading-none">
                                    {renderDetail(dayData)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </section>
        </Page>
    );
};

const Stat = ({ value, label, color }) => (
    <div className="panel flex items-baseline gap-2 px-4 py-3">
        <span className={`font-display text-3xl font-bold ${color}`}>{value}</span>
        <span className="text-sm text-slate-400">{label}</span>
    </div>
);

export default Calendar;
