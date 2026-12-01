import { Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExerciseThumbnail } from '../../../components/body/ExerciseThumbnail';
import { Badge } from '../../../components/ui/Badge';
import { RECORD_LABELS, type RecordKind } from '../../../domain/strength/records';
import type { Exercise } from '../../../types/exercise';
import type { Workout } from '../../../types/workout';
import { cn } from '../../../utils/cn';
import { formatNumber } from '../../../utils/format';

interface WorkoutExercisesViewProps {
  workout: Workout;
  getExercise: (id: string) => Exercise;
  /** Records set during this workout, by exercise id. */
  records?: Map<string, RecordKind[]>;
}

/** Read-only detail of a workout: exercises, sets, loads and reps. */
export function WorkoutExercisesView({ workout, getExercise, records }: WorkoutExercisesViewProps) {
  if (!workout.exercises.length) {
    return <p className="text-[14px] text-subtle">Aucun exercice dans cette séance.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {workout.exercises.map((entry) => {
        const exercise = getExercise(entry.exerciseId);
        const prs = records?.get(entry.exerciseId) ?? [];
        let normalIndex = 0;
        return (
          <div key={entry.id} className="rounded-2xl glass p-4">
            <div className="mb-3 flex items-center gap-3">
              <ExerciseThumbnail exercise={exercise} className="size-11" />
              <div className="min-w-0 flex-1">
                <Link to={`/musculation/exercices/${exercise.id}`} className="flex min-h-11 items-center text-[16px] font-medium leading-tight hover:underline desk:min-h-0 desk:text-[15px]">
                  {exercise.name}
                </Link>
                {entry.repRange && (
                  <p className="text-[12px] text-subtle">
                    Objectif {entry.repRange.min}–{entry.repRange.max} reps
                  </p>
                )}
              </div>
            </div>

            {prs.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {prs.map((kind) => (
                  <Badge key={kind} tone="accent">
                    <Trophy className="size-3" aria-hidden />
                    {RECORD_LABELS[kind]}
                  </Badge>
                ))}
              </div>
            )}

            <table className="w-full text-[15px] desk:text-[14px]">
              <thead>
                <tr className="text-left text-[11px] font-medium uppercase tracking-wide text-subtle">
                  <th className="w-14 pb-1.5 font-medium">Série</th>
                  <th className="pb-1.5 font-medium">Charge × reps</th>
                  <th className="w-14 pb-1.5 text-right font-medium">RPE</th>
                </tr>
              </thead>
              <tbody>
                {entry.sets.map((set) => {
                  const label = set.kind === 'warmup' ? 'É' : String(++normalIndex);
                  return (
                    <tr key={set.id} className={cn('border-t border-hairline', !set.done && 'text-subtle')}>
                      <td className={cn('py-1.5 font-medium', set.kind === 'warmup' && 'text-warning')}>{label}</td>
                      <td className="py-1.5 tabular-nums">
                        {set.reps !== null
                          ? `${set.weight !== null ? `${formatNumber(set.weight, 2)} kg` : 'PDC'} × ${set.reps}`
                          : '—'}
                        {!set.done && <span className="ml-2 text-[12px]">(non validée)</span>}
                      </td>
                      <td className="py-1.5 text-right tabular-nums text-muted">{set.rpe ?? ''}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {entry.notes && <p className="mt-3 whitespace-pre-line text-[13px] text-muted">{entry.notes}</p>}
          </div>
        );
      })}
    </div>
  );
}
