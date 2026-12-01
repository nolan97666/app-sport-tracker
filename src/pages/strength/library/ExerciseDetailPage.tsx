import { Pencil, Play, Plus, SearchX, Trash2, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../../components/BackLink';
import { BodyMap, exerciseIntensities } from '../../../components/body/BodyMap';
import { TrendChart } from '../../../components/charts/TrendChart';
import { Badge } from '../../../components/ui/Badge';
import { Button, buttonClass } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { EmptyState } from '../../../components/ui/EmptyState';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { EQUIPMENT_LABELS, MUSCLE_LABELS, TYPE_LABELS } from '../../../data/exercises/labels';
import { getExerciseHistory, type ExerciseSession } from '../../../domain/strength/performance';
import { computeRecords, RECORD_LABELS, type RecordKind, type RecordValue } from '../../../domain/strength/records';
import { useCompletedWorkouts, useExerciseCatalog, useInProgressWorkout } from '../../../hooks/data/useStrengthData';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { deleteCustomExercise } from '../../../services/exerciseService';
import { addExerciseToWorkout, buildExerciseFromHistory, startWorkout } from '../../../services/workoutService';
import { formatShortDate, parseISODate } from '../../../utils/date';
import { formatNumber, formatSigned } from '../../../utils/format';
import { ExerciseFormDialog } from './ExerciseFormDialog';

type Metric = 'maxWeight' | 'bestReps' | 'volume' | 'bestOneRepMax';

const METRICS: ReadonlyArray<{ value: Metric; label: string; unit: string }> = [
  { value: 'maxWeight', label: 'Charge', unit: 'kg' },
  { value: 'bestReps', label: 'Reps', unit: 'reps' },
  { value: 'volume', label: 'Volume', unit: 'kg' },
  { value: 'bestOneRepMax', label: '1RM estimé', unit: 'kg' },
];

export function ExerciseDetailPage() {
  const { exerciseId = '' } = useParams();
  const { findExercise, isLoading } = useExerciseCatalog();
  const workouts = useCompletedWorkouts();
  const inProgress = useInProgressWorkout();
  const navigate = useNavigate();
  const [metric, setMetric] = useState<Metric>('maxWeight');
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exercise = findExercise(exerciseId);
  useDocumentTitle(exercise?.name ?? 'Exercice');

  const history = useMemo(() => (workouts ? getExerciseHistory(workouts, exerciseId) : []), [workouts, exerciseId]);
  const records = useMemo(() => computeRecords(history), [history]);

  if (isLoading || workouts === undefined) return null;
  if (!exercise) {
    return (
      <EmptyState icon={SearchX} title="Exercice introuvable" description="Cet exercice n’existe pas ou a été supprimé.">
        <Link to="/musculation/exercices" className={buttonClass()}>
          Retour à la bibliothèque
        </Link>
      </EmptyState>
    );
  }

  const metricInfo = METRICS.find((m) => m.value === metric)!;
  const chartData = history.map((s) => ({
    key: s.workoutId,
    label: formatShortDate(parseISODate(s.date)),
    value: s[metric],
    caption: s.workoutName,
  }));

  const addToCurrent = async () => {
    if (!inProgress) return;
    await addExerciseToWorkout(inProgress.id, exercise.id);
    navigate(`/musculation/seances/${inProgress.id}/edition`);
  };
  const startWith = async () => {
    const workout = await startWorkout('Séance', [await buildExerciseFromHistory(exercise.id)]);
    navigate(`/musculation/seances/${workout.id}/edition`);
  };

  return (
    <div>
      <BackLink to="/musculation/exercices" label="Bibliothèque" />

      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap gap-1.5">
            <Badge tone="accent">{MUSCLE_LABELS[exercise.primaryMuscle]}</Badge>
            <Badge>{EQUIPMENT_LABELS[exercise.equipment]}</Badge>
            <Badge>{TYPE_LABELS[exercise.type]}</Badge>
            {exercise.isCustom && <Badge>Personnalisé</Badge>}
          </div>
          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.025em] sm:text-[38px]">{exercise.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {inProgress ? (
            <Button variant="accent" onClick={addToCurrent}>
              <Plus className="size-4" aria-hidden />
              Ajouter à la séance en cours
            </Button>
          ) : (
            <Button variant="accent" onClick={startWith}>
              <Play className="size-4" aria-hidden />
              Démarrer une séance
            </Button>
          )}
          {exercise.isCustom && (
            <>
              <Button onClick={() => setIsEditing(true)} aria-label="Modifier l’exercice">
                <Pencil className="size-4" aria-hidden />
              </Button>
              <Button variant="ghost" onClick={() => setConfirmDelete(true)} className="hover:text-red-400" aria-label="Supprimer l’exercice">
                <Trash2 className="size-4" aria-hidden />
              </Button>
            </>
          )}
        </div>
      </header>

      {error && <p className="mb-6 rounded-2xl bg-red-500/10 px-4 py-3 text-[14px] text-red-300">{error}</p>}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <Card className="flex flex-col">
          <BodyMap
            intensities={exerciseIntensities(exercise.primaryMuscle, exercise.secondaryMuscles)}
            className="mx-auto h-64 w-full max-w-64"
            showLabels
          />
          <div className="mt-4 flex flex-col gap-1 border-t border-hairline pt-4 text-[13px]">
            <p className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-accent" aria-hidden /> Principal : {MUSCLE_LABELS[exercise.primaryMuscle]}
            </p>
            {exercise.secondaryMuscles.length > 0 && (
              <p className="flex items-center gap-2 text-muted">
                <span className="size-2 rounded-full bg-accent/35" aria-hidden /> Secondaires :{' '}
                {exercise.secondaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
              </p>
            )}
          </div>
        </Card>

        <Card>
          {exercise.description && <p className="text-[15px] leading-relaxed text-muted">{exercise.description}</p>}
          {exercise.instructions.length > 0 && (
            <>
              <h2 className="mb-3 mt-5 text-[15px] font-semibold">Exécution</h2>
              <ol className="flex flex-col gap-3">
                {exercise.instructions.map((step, i) => (
                  <li key={i} className="flex gap-3 text-[14px] leading-relaxed">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[12px] font-semibold">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </>
          )}
        </Card>
      </div>

      <section className="mt-7 md:mt-10">
        <h2 className="mb-4 text-[20px] font-semibold tracking-[-0.02em]">Records personnels</h2>
        {history.length === 0 ? (
          <p className="text-[14px] text-subtle">Aucune performance enregistrée pour cet exercice.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {(Object.keys(RECORD_LABELS) as RecordKind[]).map((kind) => (
              <RecordTile key={kind} kind={kind} record={records[kind]} />
            ))}
          </div>
        )}
      </section>

      {history.length > 0 && (
        <section className="mt-7 md:mt-10">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Évolution</h2>
            <SegmentedControl label="Mesure affichée" options={METRICS} value={metric} onChange={setMetric} />
          </div>
          <Card>
            <p className="mb-3 text-[13px] text-muted">
              {metricInfo.label} par séance ({metricInfo.unit})
            </p>
            {history.length < 2 ? (
              <p className="py-10 text-center text-[14px] text-subtle">Le graphique apparaîtra dès la deuxième séance.</p>
            ) : (
              <TrendChart
                data={chartData}
                formatValue={(v) => formatNumber(v, metric === 'bestReps' ? 0 : 1)}
                zeroBased={metric === 'volume'}
              />
            )}
          </Card>
        </section>
      )}

      {history.length > 0 && (
        <section className="mt-7 md:mt-10">
          <h2 className="mb-4 text-[20px] font-semibold tracking-[-0.02em]">Historique</h2>
          <div className="flex flex-col gap-3">
            {[...history].reverse().map((session, index, list) => (
              <HistoryRow key={session.workoutId} session={session} previous={list[index + 1] ?? null} />
            ))}
          </div>
        </section>
      )}

      <ExerciseFormDialog open={isEditing} onClose={() => setIsEditing(false)} exercise={exercise} />
      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer cet exercice ?"
        message="Cet exercice personnalisé sera supprimé de la bibliothèque."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false);
          try {
            await deleteCustomExercise(exercise.id);
            navigate('/musculation/exercices', { replace: true });
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Suppression impossible.');
          }
        }}
      />
    </div>
  );
}

function RecordTile({ kind, record }: { kind: RecordKind; record: RecordValue | null }) {
  const value =
    record === null
      ? '—'
      : kind === 'bestReps'
        ? `${record.value} reps`
        : `${formatNumber(record.value, kind === 'bestVolume' ? 0 : 1)} kg`;
  return (
    <Card className="p-4 sm:p-5">
      <p className="flex items-center gap-1.5 text-[13px] text-muted">
        <Trophy className="size-3.5 text-accent" aria-hidden />
        {RECORD_LABELS[kind]}
      </p>
      <p className="mt-3 text-[24px] font-semibold tracking-[-0.02em] tabular-nums">{value}</p>
      {record && (
        <p className="mt-1 text-[12px] text-subtle">
          {kind === 'bestReps' && record.weight ? `à ${formatNumber(record.weight, 2)} kg · ` : ''}
          {formatShortDate(parseISODate(record.date))}
        </p>
      )}
    </Card>
  );
}

function HistoryRow({ session, previous }: { session: ExerciseSession; previous: ExerciseSession | null }) {
  const deltaWeight = previous ? session.maxWeight - previous.maxWeight : null;
  const deltaVolume = previous ? session.volume - previous.volume : null;
  return (
    <Link
      to={`/musculation/seances/${session.workoutId}`}
      className="rounded-2xl glass p-4 transition-colors hover:bg-surface-raised"
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[15px] font-medium">{session.workoutName}</p>
        <p className="shrink-0 text-[13px] text-subtle">{formatShortDate(parseISODate(session.date))}</p>
      </div>
      <p className="mt-1.5 text-[14px] tabular-nums text-muted">
        {session.workingSets
          .map((s) => `${s.weight !== null ? formatNumber(s.weight, 2) : 'PDC'} × ${s.reps}`)
          .join('  ·  ')}
      </p>
      {previous && (
        <p className="mt-2 text-[12px] text-subtle">
          vs séance précédente : charge max {formatSigned(deltaWeight!, 2)} kg · volume {formatSigned(deltaVolume!, 0)} kg
        </p>
      )}
    </Link>
  );
}
