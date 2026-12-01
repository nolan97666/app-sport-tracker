import { Dialog } from '../../../components/ui/Dialog';
import { ListGroup, ListRow } from '../../../components/ui/ListGroup';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { useIsMobile } from '../../../hooks/useMediaQuery';
import { ArrowDown, ArrowUp, Check, Ellipsis, Info, NotebookPen, Plus, Target, Trash2, TrendingUp, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExerciseThumbnail } from '../../../components/body/ExerciseThumbnail';
import { Button } from '../../../components/ui/Button';
import { TextArea } from '../../../components/ui/Field';
import { matchPreviousSets, type ExerciseSession } from '../../../domain/strength/performance';
import { getProgressionAdvice, type AdviceTone } from '../../../domain/strength/progression';
import { createEmptySet } from '../../../services/workoutService';
import type { Exercise } from '../../../types/exercise';
import type { WorkoutExercise, WorkoutSet } from '../../../types/workout';
import { cn } from '../../../utils/cn';
import { formatNumber } from '../../../utils/format';
import { DecimalCell } from './DecimalCell';

const REST_OPTIONS = [0, 30, 45, 60, 90, 120, 150, 180, 240, 300];

const formatRest = (seconds: number) =>
  seconds === 0 ? 'Aucun' : seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min${seconds % 60 ? ` ${seconds % 60}` : ''}`;

const formatSet = (set: WorkoutSet) =>
  `${set.weight !== null ? formatNumber(set.weight, 2) : 'PDC'} × ${set.reps ?? '—'}`;

const ADVICE_STYLE: Record<AdviceTone, { icon: typeof Info; className: string }> = {
  increase: { icon: TrendingUp, className: 'border-accent/25 bg-accent-soft' },
  reps: { icon: Target, className: 'border-hairline bg-white/[0.03]' },
  hold: { icon: Info, className: 'border-hairline bg-white/[0.03]' },
  info: { icon: Info, className: 'border-hairline bg-white/[0.03]' },
};

interface ExerciseBlockProps {
  entry: WorkoutExercise;
  exercise: Exercise;
  previous: ExerciseSession | null;
  onChange: (entry: WorkoutExercise) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
  isFirst: boolean;
  isLast: boolean;
  /** Called when a set is validated, to start the rest timer. */
  onSetCompleted: (restSeconds: number | null) => void;
}

export function ExerciseBlock({
  entry,
  exercise,
  previous,
  onChange,
  onRemove,
  onMove,
  isFirst,
  isLast,
  onSetCompleted,
}: ExerciseBlockProps) {
  const [showNotes, setShowNotes] = useState(entry.notes.length > 0);
  const isMobile = useIsMobile();
  const [showOptions, setShowOptions] = useState(false);
  /** Id of the set whose options are open (phones). */
  const [setOptions, setSetOptions] = useState<string | null>(null);
  const [showRpe, setShowRpe] = useState(entry.sets.some((s) => s.rpe !== null));

  const previousSets = matchPreviousSets(entry.sets, previous);

  const updateSet = (id: string, patch: Partial<WorkoutSet>) =>
    onChange({ ...entry, sets: entry.sets.map((s) => (s.id === id ? { ...s, ...patch } : s)) });

  const addSet = () => {
    const last = entry.sets[entry.sets.length - 1];
    const set = { ...createEmptySet('normal'), weight: last?.weight ?? null, reps: last?.reps ?? null };
    onChange({ ...entry, sets: [...entry.sets, set] });
  };

  const toggleDone = (set: WorkoutSet, prev: WorkoutSet | null) => {
    if (set.done) {
      updateSet(set.id, { done: false });
      return;
    }
    // Validate with the typed values, or the previous session's values when left empty
    const weight = set.weight ?? prev?.weight ?? null;
    const reps = set.reps ?? prev?.reps ?? null;
    if (reps === null) return;
    updateSet(set.id, { done: true, weight, reps });
    onSetCompleted(entry.restSeconds);
  };

  const setRange = (key: 'min' | 'max', raw: number | null) => {
    const current = entry.repRange ?? { min: 0, max: 0 };
    const next = { ...current, [key]: raw ?? 0 };
    onChange({ ...entry, repRange: next.min > 0 || next.max > 0 ? next : null });
  };
  const rangeInvalid = entry.repRange !== null && (entry.repRange.min <= 0 || entry.repRange.max < entry.repRange.min);
  const advice = getProgressionAdvice(previous, rangeInvalid ? null : entry.repRange, exercise.equipment);

  let normalIndex = 0;
  // Phones: no delete column, the set number opens its options
  const grid = showRpe
    ? 'gap-1.5 sm:gap-2 grid-cols-[2.75rem_minmax(0,1fr)_4rem_3.25rem_3.25rem_3rem] md:grid-cols-[2.25rem_minmax(0,1fr)_4.25rem_3.5rem_3rem_2.75rem_2.75rem]'
    : 'gap-1.5 sm:gap-2 grid-cols-[2.75rem_minmax(0,1fr)_4.75rem_4rem_3rem] md:grid-cols-[2.25rem_minmax(0,1fr)_4.5rem_3.75rem_2.75rem_2.75rem]';

  const settings = (
    <div className="flex flex-col gap-4 text-[16px] text-muted md:mt-4 md:flex-row md:flex-wrap md:items-center md:gap-x-4 md:gap-y-2 desk:text-[13px]">
        <label className="flex items-center justify-between gap-2">
          Fourchette
          <span className="flex items-center gap-1">
            <DecimalCell
              value={entry.repRange?.min || null}
              onChange={(v) => setRange('min', v)}
              allowDecimals={false}
              placeholder="8"
              label="Répétitions minimum"
              width="w-16 desk:w-11"
              className={cn('desk:h-8 desk:text-[14px]', rangeInvalid && 'ring-1 ring-danger/60')}
            />
            –
            <DecimalCell
              value={entry.repRange?.max || null}
              onChange={(v) => setRange('max', v)}
              allowDecimals={false}
              placeholder="12"
              label="Répétitions maximum"
              width="w-16 desk:w-11"
              className={cn('desk:h-8 desk:text-[14px]', rangeInvalid && 'ring-1 ring-danger/60')}
            />
            reps
          </span>
        </label>
        <label className="flex items-center justify-between gap-2">
          Repos
          <select
            value={entry.restSeconds ?? 0}
            onChange={(e) => onChange({ ...entry, restSeconds: Number(e.target.value) || null })}
            className="h-12 rounded-xl bg-white/[0.07] px-3 text-[16px] text-fg outline-none desk:h-8 desk:rounded-lg desk:px-2 desk:text-[14px]"
          >
            {REST_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {formatRest(s)}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2 max-md:[&>button]:flex-1 md:ml-auto md:gap-1">
          <Button size="sm" variant={showRpe ? 'secondary' : 'ghost'} onClick={() => setShowRpe((v) => !v)} aria-pressed={showRpe}>
            RPE
          </Button>
          <Button size="sm" variant={showNotes ? 'secondary' : 'ghost'} onClick={() => setShowNotes((v) => !v)} aria-pressed={showNotes}>
            <NotebookPen className="size-3.5" aria-hidden />
            Note
          </Button>
        </div>
      </div>
  );

  const optionsSet = entry.sets.find((item) => item.id === setOptions) ?? null;

  return (
    <section className="glass rounded-card p-3 sm:p-5" aria-label={exercise.name}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <ExerciseThumbnail exercise={exercise} className="size-11" />
        <Link to={`/musculation/exercices/${exercise.id}`} className="flex min-h-11 min-w-0 flex-1 flex-col justify-center hover:underline">
          <span className="w-full truncate text-[17px] font-semibold md:text-[16px]">{exercise.name}</span>
          <span className="truncate text-[13px] text-subtle md:hidden">
            {[entry.repRange && !rangeInvalid ? `${entry.repRange.min}–${entry.repRange.max} reps` : null, entry.restSeconds ? `Repos ${formatRest(entry.restSeconds)}` : null]
              .filter(Boolean)
              .join(' · ') || 'Aucun objectif'}
          </span>
        </Link>
        <Button size="icon" variant="ghost" onClick={() => setShowOptions(true)} aria-label={`Options : ${exercise.name}`} className="-mr-1 md:hidden">
          <Ellipsis className="size-5" aria-hidden />
        </Button>
        <div className="hidden shrink-0 items-center md:flex">
          <Button size="icon" variant="ghost" onClick={() => onMove(-1)} disabled={isFirst} aria-label="Monter l’exercice">
            <ArrowUp className="size-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => onMove(1)} disabled={isLast} aria-label="Descendre l’exercice">
            <ArrowDown className="size-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={onRemove} aria-label="Retirer l’exercice" className="hover:text-danger">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {!isMobile && settings}

      {showNotes && (
        <TextArea
          value={entry.notes}
          onChange={(e) => onChange({ ...entry, notes: e.target.value })}
          placeholder="Notes personnelles (réglages, sensations…)"
          className="mt-3 min-h-16 desk:text-[14px]"
        />
      )}

      {advice && (
        <div className={cn('mt-3 flex gap-3 rounded-2xl border px-3.5 py-3', ADVICE_STYLE[advice.tone].className)}>
          {(() => {
            const Icon = ADVICE_STYLE[advice.tone].icon;
            return <Icon className={cn('mt-0.5 size-4 shrink-0', advice.tone === 'increase' ? 'text-accent' : 'text-muted')} aria-hidden />;
          })()}
          <div>
            <p className="text-[14px] font-medium">{advice.title}</p>
            <p className="text-[13px] text-muted">{advice.detail}</p>
            <p className="mt-1 text-[12px] text-subtle">Suggestion indicative : rien n’est modifié automatiquement.</p>
          </div>
        </div>
      )}

      {/* Sets */}
      <div className="mt-4" role="table" aria-label={`Séries — ${exercise.name}`}>
        <div role="row" className={cn('grid items-center pb-1.5 text-[11px] md:px-1 font-medium uppercase tracking-wide text-subtle', grid)}>
          <span role="columnheader" className="text-center">Série</span>
          <span role="columnheader">Précédent</span>
          <span role="columnheader" className="text-center">Kg</span>
          <span role="columnheader" className="text-center">Reps</span>
          {showRpe && <span role="columnheader" className="text-center">RPE</span>}
          <span role="columnheader" className="sr-only">Validée</span>
          <span role="columnheader" className="sr-only">Supprimer</span>
        </div>

        {entry.sets.map((set, index) => {
          const prev = previousSets[index] ?? null;
          const isWarmup = set.kind === 'warmup';
          const label = isWarmup ? 'É' : String(++normalIndex);
          const canValidate = set.reps !== null || prev?.reps != null;
          return (
            <div
              key={set.id}
              role="row"
              className={cn(
                'grid items-center rounded-2xl py-1 transition-colors md:px-1 duration-200',
                grid,
                set.done && 'bg-accent-soft',
              )}
            >
              <button
                type="button"
                role="cell"
                onClick={() => (isMobile ? setSetOptions(set.id) : updateSet(set.id, { kind: isWarmup ? 'normal' : 'warmup' }))}
                title={isWarmup ? 'Échauffement — cliquer pour une série normale' : 'Cliquer pour une série d’échauffement'}
                aria-label={`Série ${label}, ${isWarmup ? 'échauffement' : 'normale'}. ${isMobile ? 'Options' : 'Changer le type'}`}
                className={cn(
                  'h-12 rounded-xl text-[17px] font-semibold transition-colors hover:bg-white/[0.06] desk:h-8 desk:rounded-lg desk:text-[14px]',
                  isWarmup ? 'text-warning' : 'text-fg',
                )}
              >
                {label}
              </button>
              <button
                type="button"
                role="cell"
                disabled={!prev}
                onClick={() => prev && updateSet(set.id, { weight: prev.weight, reps: prev.reps })}
                title={prev ? 'Reprendre ces valeurs' : undefined}
                className="h-12 min-w-11 truncate text-left text-[15px] tabular-nums text-muted transition-colors enabled:hover:text-fg desk:h-9 desk:text-[13px]"
              >
                {prev ? formatSet(prev) : '—'}
              </button>
              <div role="cell">
                <DecimalCell
                  value={set.weight}
                  onChange={(weight) => updateSet(set.id, { weight })}
                  placeholder={prev?.weight != null ? formatNumber(prev.weight, 2) : '0'}
                  label={`Charge série ${label} (kg)`}
                />
              </div>
              <div role="cell">
                <DecimalCell
                  value={set.reps}
                  onChange={(reps) => updateSet(set.id, { reps })}
                  allowDecimals={false}
                  placeholder={prev?.reps != null ? String(prev.reps) : '0'}
                  label={`Répétitions série ${label}`}
                />
              </div>
              {showRpe && (
                <div role="cell">
                  <DecimalCell
                    value={set.rpe}
                    onChange={(rpe) => updateSet(set.id, { rpe: rpe === null ? null : Math.min(10, rpe) })}
                    placeholder="–"
                    label={`RPE série ${label}`}
                  />
                </div>
              )}
              <button
                type="button"
                role="cell"
                onClick={() => toggleDone(set, prev)}
                disabled={!canValidate}
                aria-pressed={set.done}
                aria-label={set.done ? `Série ${label} validée — annuler` : `Valider la série ${label}`}
                className={cn(
                  'flex size-12 items-center justify-center rounded-xl transition-[background-color,transform] desk:size-9 desk:rounded-lg duration-200 active:scale-90 disabled:opacity-30',
                  set.done ? 'bg-accent text-canvas' : 'bg-white/[0.06] text-subtle hover:text-fg',
                )}
              >
                <Check className="size-5 desk:size-4" strokeWidth={2.75} />
              </button>
              <button
                type="button"
                role="cell"
                onClick={() => onChange({ ...entry, sets: entry.sets.filter((s) => s.id !== set.id) })}
                aria-label={`Supprimer la série ${label}`}
                className="hidden size-11 items-center justify-center rounded-full text-subtle transition-colors hover:text-danger md:flex desk:size-7"
              >
                <X className="size-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <Button variant="ghost" size="sm" onClick={addSet} className="mt-2 w-full rounded-xl bg-white/[0.05]">
        <Plus className="size-3.5" aria-hidden />
        Ajouter une série
      </Button>

      <Dialog open={showOptions} onClose={() => setShowOptions(false)} title={exercise.name}>
        {settings}
        <ListGroup className="mt-5">
          <ListRow icon={ArrowUp} label="Monter" onClick={() => onMove(-1)} disabled={isFirst} />
          <ListRow icon={ArrowDown} label="Descendre" onClick={() => onMove(1)} disabled={isLast} />
          <ListRow icon={Trash2} label="Retirer l’exercice" onClick={onRemove} tone="danger" />
        </ListGroup>
      </Dialog>

      <Dialog open={optionsSet !== null} onClose={() => setSetOptions(null)} title="Série">
        {optionsSet && (
          <>
            <SegmentedControl
              label="Type de série"
              value={optionsSet.kind}
              onChange={(kind) => updateSet(optionsSet.id, { kind })}
              options={[
                { value: 'normal', label: 'Normale' },
                { value: 'warmup', label: 'Échauffement' },
              ]}
            />
            <ListGroup className="mt-5">
              <ListRow
                icon={Trash2}
                label="Supprimer la série"
                tone="danger"
                onClick={() => {
                  setSetOptions(null);
                  onChange({ ...entry, sets: entry.sets.filter((item) => item.id !== optionsSet.id) });
                }}
              />
            </ListGroup>
          </>
        )}
      </Dialog>
    </section>
  );
}
