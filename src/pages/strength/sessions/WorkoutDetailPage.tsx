import { Pencil, Repeat, SearchX, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../../components/BackLink';
import { Button, buttonClass } from '../../../components/ui/Button';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { EmptyState } from '../../../components/ui/EmptyState';
import { StatTile } from '../../../components/ui/StatTile';
import { getWorkoutRecords } from '../../../domain/strength/records';
import { summarizeWorkout } from '../../../domain/strength/stats';
import {
  useCompletedWorkouts,
  useExerciseCatalog,
  useInProgressWorkout,
  useWorkout,
} from '../../../hooks/data/useStrengthData';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { deleteWorkout, startWorkoutFromTemplate } from '../../../services/workoutService';
import { formatFullDate, parseISODate } from '../../../utils/date';
import { formatDuration, formatNumber } from '../../../utils/format';
import { WorkoutExercisesView } from '../components/WorkoutExercisesView';

export function WorkoutDetailPage() {
  const { workoutId } = useParams();
  const workout = useWorkout(workoutId);
  const completed = useCompletedWorkouts();
  const inProgress = useInProgressWorkout();
  const { getExercise } = useExerciseCatalog();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  useDocumentTitle(workout?.name ?? 'Séance');

  const records = useMemo(
    () => (workout && completed ? getWorkoutRecords(completed, workout) : new Map()),
    [workout, completed],
  );

  if (workout === undefined) return null;
  if (workout === null) {
    return (
      <EmptyState icon={SearchX} title="Séance introuvable" description="Cette séance n’existe pas ou a été supprimée.">
        <Link to="/musculation" className={buttonClass()}>
          Retour aux séances
        </Link>
      </EmptyState>
    );
  }

  const summary = summarizeWorkout(workout);
  const isDraft = workout.status === 'in_progress';

  const repeat = async () => {
    const next = await startWorkoutFromTemplate(workout.id);
    navigate(`/musculation/seances/${next.id}/edition`);
  };

  return (
    <div>
      <BackLink to="/musculation" label="Musculation" />

      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-[13px] font-medium uppercase tracking-[0.08em] text-subtle">
            {formatFullDate(parseISODate(workout.date))}
          </p>
          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.025em] sm:text-[40px]">{workout.name}</h1>
          {isDraft && <p className="mt-1 text-[14px] text-accent">Séance en cours</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/musculation/seances/${workout.id}/edition`} className={buttonClass(isDraft ? 'accent' : 'secondary')}>
            <Pencil className="size-4" aria-hidden />
            {isDraft ? 'Reprendre' : 'Modifier'}
          </Link>
          {!isDraft && (
            <Button onClick={repeat} disabled={Boolean(inProgress)} title={inProgress ? 'Une séance est déjà en cours' : undefined}>
              <Repeat className="size-4" aria-hidden />
              Refaire
            </Button>
          )}
          <Button variant="ghost" onClick={() => setConfirmDelete(true)} className="hover:text-red-400" aria-label="Supprimer la séance">
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      </header>

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Durée" value={workout.durationMinutes ? formatDuration(workout.durationMinutes) : '—'} />
        <StatTile label="Exercices" value={String(summary.exercises)} />
        <StatTile label="Séries validées" value={String(summary.sets)} />
        <StatTile label="Volume" value={formatNumber(summary.volume, 0)} unit="kg" />
      </div>

      <WorkoutExercisesView workout={workout} getExercise={getExercise} records={records} />

      {workout.notes && (
        <div className="mt-6">
          <h2 className="mb-2 text-[15px] font-semibold">Notes</h2>
          <p className="whitespace-pre-line text-[14px] text-muted">{workout.notes}</p>
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer cette séance ?"
        message="La séance et toutes ses performances seront définitivement supprimées. Vos statistiques et records seront recalculés."
        onConfirm={async () => {
          await deleteWorkout(workout.id);
          navigate('/musculation', { replace: true });
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
