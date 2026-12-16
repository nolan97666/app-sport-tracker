import { Clock, Flame, HeartPulse, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDurationLong } from '../../../domain/cardio/metrics';
import { useCardioDay } from '../../../hooks/data/useCardioData';
import { formatNumber } from '../../../utils/format';

/** Cardio totals of the selected day (shared computation with Cardio and Nutrition). Hidden when empty. */
export function CardioDaySummary({ date }: { date: string }) {
  const day = useCardioDay(date);
  if (!day || day.totals.count === 0) return null;
  const { count, durationSeconds, distanceKm, calories } = day.totals;

  const items = [
    { icon: HeartPulse, label: 'Activités cardio', value: String(count) },
    { icon: Clock, label: 'Durée', value: formatDurationLong(durationSeconds) },
    { icon: Route, label: 'Distance', value: distanceKm ? `${formatNumber(distanceKm, 1)} km` : '—' },
    { icon: Flame, label: 'Calories dépensées (est.)', value: `≈ ${formatNumber(calories, 0)} kcal` },
  ];

  return (
    <Link
      to="/cardio/historique"
      className="lift mb-3 grid grid-cols-2 gap-x-4 gap-y-3 rounded-card glass px-4 py-3.5 sm:grid-cols-4 sm:px-5"
      aria-label="Résumé cardio du jour"
    >
      {items.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-center gap-2.5">
          <span className="tile flex size-8 shrink-0 items-center justify-center rounded-[10px]">
            <Icon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] text-subtle">{label}</p>
            <p className="text-[15px] font-semibold tabular-nums">{value}</p>
          </div>
        </div>
      ))}
    </Link>
  );
}
