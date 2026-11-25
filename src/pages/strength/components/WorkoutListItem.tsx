import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { summarizeWorkout } from '../../../domain/strength/stats';
import type { Workout } from '../../../types/workout';
import { formatWeekdayShort, parseISODate } from '../../../utils/date';
import { formatCompact, formatDuration, pluralize } from '../../../utils/format';

/** Row of a workout in history lists. */
export function WorkoutListItem({ workout }: { workout: Workout }) {
  const date = parseISODate(workout.date);
  const summary = summarizeWorkout(workout);
  const meta = [
    workout.durationMinutes ? formatDuration(workout.durationMinutes) : null,
    pluralize(summary.exercises, 'exercice'),
    pluralize(summary.sets, 'série'),
    summary.volume > 0 ? `${formatCompact(summary.volume)} kg` : null,
  ].filter(Boolean);

  return (
    <Link
      to={`/musculation/seances/${workout.id}`}
      className="group flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-white/[0.04]"
    >
      <div className="flex w-11 shrink-0 flex-col items-center rounded-xl bg-surface-raised py-1.5">
        <span className="text-[10px] font-medium uppercase text-subtle">{formatWeekdayShort(date).replace('.', '')}</span>
        <span className="text-[17px] font-semibold leading-tight tabular-nums">{date.getDate()}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">{workout.name}</p>
        <p className="truncate text-[13px] text-subtle">{meta.join(' · ')}</p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
