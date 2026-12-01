import { Dumbbell, Plus, Repeat } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { useCompletedWorkouts, useExerciseCatalog, useInProgressWorkout } from '../../../hooks/data/useStrengthData';
import { startWorkoutFromTemplate } from '../../../services/workoutService';
import type { Workout } from '../../../types/workout';
import { formatMonthYear, formatShortDate, parseISODate } from '../../../utils/date';
import { NewWorkoutDialog } from '../components/NewWorkoutDialog';
import { WorkoutListItem } from '../components/WorkoutListItem';

export function SessionsPage() {
  useDocumentTitle('Mes séances');
  const workouts = useCompletedWorkouts();
  const inProgress = useInProgressWorkout();
  const { getExercise } = useExerciseCatalog();
  const navigate = useNavigate();
  const [isNewOpen, setIsNewOpen] = useState(false);

  const closeNew = useCallback(() => setIsNewOpen(false), []);

  const hasDraft = Boolean(inProgress);

  // Opened by the "+" button (?nouvelle=1)
  const [params, setParams] = useSearchParams();
  const requested = params.has('nouvelle');
  useEffect(() => {
    if (!requested || inProgress === undefined) return;
    if (!inProgress) setIsNewOpen(true);
    setParams({}, { replace: true });
  }, [requested, inProgress, setParams]);

  /** Latest workout for each distinct name: reusable as a template. */
  const templates = useMemo(() => {
    const seen = new Map<string, Workout>();
    for (const workout of workouts ?? []) {
      const key = workout.name.trim().toLowerCase();
      if (!seen.has(key) && workout.exercises.length) seen.set(key, workout);
    }
    return [...seen.values()];
  }, [workouts]);

  const byMonth = useMemo(() => {
    const groups = new Map<string, Workout[]>();
    for (const workout of workouts ?? []) {
      const key = workout.date.slice(0, 7);
      groups.set(key, [...(groups.get(key) ?? []), workout]);
    }
    return [...groups.entries()];
  }, [workouts]);

  const repeat = async (templateId: string) => {
    const workout = await startWorkoutFromTemplate(templateId);
    navigate(`/musculation/seances/${workout.id}/edition`);
  };

  if (workouts === undefined) return null;

  return (
    <div className="flex flex-col gap-7 md:gap-10">
      <section>
        <div className="mb-3 flex items-center justify-between gap-3 md:mb-4 md:items-end md:gap-4">
          <div>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Démarrer</h2>
            <p className="text-[14px] text-muted max-md:hidden">
              {hasDraft
                ? 'Terminez ou abandonnez la séance en cours avant d’en commencer une autre.'
                : 'Créez une séance vide ou reprenez la structure d’une séance passée.'}
            </p>
          </div>
          <Button variant="accent" onClick={() => setIsNewOpen(true)} disabled={hasDraft}>
            <Plus className="size-4" aria-hidden />
            Nouvelle séance
          </Button>
        </div>

        {templates.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {templates.map((template) => (
              <Card key={template.id} className="flex flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-semibold">{template.name}</p>
                    <p className="text-[12px] text-subtle">Dernière fois : {formatShortDate(parseISODate(template.date))}</p>
                  </div>
                  <Button size="sm" onClick={() => repeat(template.id)} disabled={hasDraft} aria-label={`Refaire la séance ${template.name}`}>
                    <Repeat className="size-3.5" aria-hidden />
                    Refaire
                  </Button>
                </div>
                <p className="mt-3 line-clamp-2 text-[13px] text-muted">
                  {template.exercises.map((e) => getExercise(e.exerciseId).name).join(' · ')}
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-[20px] font-semibold tracking-[-0.02em]">Historique</h2>
        {byMonth.length === 0 ? (
          <EmptyState
            compact
            icon={Dumbbell}
            title="Aucune séance enregistrée"
            description="Vos séances terminées apparaîtront ici, avec toutes vos performances."
          />
        ) : (
          <div className="flex flex-col gap-6">
            {byMonth.map(([month, list]) => (
              <div key={month}>
                <h3 className="mb-1 px-3 text-[12px] font-medium uppercase tracking-[0.08em] text-subtle">
                  {formatMonthYear(parseISODate(`${month}-01`))} · {list.length} séance{list.length > 1 ? 's' : ''}
                </h3>
                <Card className="p-1.5 sm:p-2">
                  {list.map((workout) => (
                    <WorkoutListItem key={workout.id} workout={workout} />
                  ))}
                </Card>
              </div>
            ))}
          </div>
        )}
      </section>

      <NewWorkoutDialog open={isNewOpen} onClose={closeNew} />
    </div>
  );
}
