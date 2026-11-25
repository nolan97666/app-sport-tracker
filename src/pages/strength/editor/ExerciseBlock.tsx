import { ArrowDown, ArrowUp, Check, Info, NotebookPen, Plus, Target, Trash2, TrendingUp, X } from 'lucide-react';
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
  // Tighter columns on phones so the "Précédent" column stays readable
  const grid = showRpe
    ? 'gap-1.5 sm:gap-2 grid-cols-[1.75rem_minmax(0,1fr)_3.5rem_3rem_2.5rem_2.25rem_1.25rem] sm:grid-cols-[2.25rem_minmax(0,1fr)_4.25rem_3.5rem_3rem_2.25rem_1.75rem]'
    : 'gap-1.5 sm:gap-2 grid-cols-[2rem_minmax(0,1fr)_3.75rem_3.25rem_2.25rem_1.5rem] sm:grid-cols-[2.25rem_minmax(0,1fr)_4.5rem_3.75rem_2.25rem_1.75rem]';

  return (
    <section className="rounded-card border border-hairline bg-surface p-4 sm:p-5" aria-label={exercise.name}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <ExerciseThumbnail exercise={exercise} className="size-11" />
        <Link to={`/musculation/exercices/${exercise.id}`} className="min-w-0 flex-1 truncate text-[16px] font-semibold hover:underline">
          {exercise.name}
        </Link>
        <div className="flex shrink-0 items-center">
          <Button size="icon" variant="ghost" onClick={() => onMove(-1)} disabled={isFirst} aria-label="Monter l’exercice">
            <ArrowUp className="size-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => onMove(1)} disabled={isLast} aria-label="Descendre l’exercice">
            <ArrowDown className="size-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={onRemove} aria-label="Retirer l’exercice" className="hover:text-red-400">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {/* Settings */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-muted">
        <label className="flex items-center gap-2">
          Fourchette
          <span className="flex items-center gap-1">
            <DecimalCell
              value={entry.repRange?.min || null}
              onChange={(v) => setRange('min', v)}
              allowDecimals={false}
              placeholder="8"
              label="Répétitions minimum"
              width="w-11"
              className={cn('h-8 text-[14px]', rangeInvalid && 'ring-1 ring-red-400/60')}
            />
            –
            <DecimalCell
              value={entry.repRange?.max || null}
              onChange={(v) => setRange('max', v)}
              allowDecimals={false}
              placeholder="12"
              label="Répétitions maximum"
              width="w-11"
              className={cn('h-8 text-[14px]', rangeInvalid && 'ring-1 ring-red-400/60')}
            />
            reps
          </span>
        </label>
        <label className="flex items-center gap-2">
          Repos
          <select
            value={entry.restSeconds ?? 0}
            onChange={(e) => onChange({ ...entry, restSeconds: Number(e.target.value) || null })}
            className="h-8 rounded-lg bg-white/[0.06] px-2 text-[14px] text-fg outline-none"
          >
            {REST_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {formatRest(s)}
              </option>
            ))}
          </select>
        </label>
        <div className="ml-auto flex gap-1">
          <Button size="sm" variant={showRpe ? 'secondary' : 'ghost'} onClick={() => setShowRpe((v) => !v)} aria-pressed={showRpe}>
            RPE
          </Button>
          <Button size="sm" variant={showNotes ? 'secondary' : 'ghost'} onClick={() => setShowNotes((v) => !v)} aria-pressed={showNotes}>
            <NotebookPen className="size-3.5" aria-hidden />
            Note
          </Button>
        </div>
      </div>

      {showNotes && (
        <TextArea
          value={entry.notes}
          onChange={(e) => onChange({ ...entry, notes: e.target.value })}
          placeholder="Notes personnelles (réglages, sensations…)"
          className="mt-3 min-h-16 text-[14px]"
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
            <p className="mt-1 text-[11px] text-subtle">Suggestion indicative : rien n’est modifié automatiquement.</p>
          </div>
        </div>
      )}

      {/* Sets */}
      <div className="mt-4" role="table" aria-label={`Séries — ${exercise.name}`}>
        <div role="row" className={cn('grid items-center px-1 pb-1.5 text-[11px] font-medium uppercase tracking-wide text-subtle', grid)}>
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
                'grid items-center rounded-xl px-1 py-1 transition-colors duration-200',
                grid,
                set.done && 'bg-accent-soft',
              )}
            >
              <button
                type="button"
                role="cell"
                onClick={() => updateSet(set.id, { kind: isWarmup ? 'normal' : 'warmup' })}
                title={isWarmup ? 'Échauffement — cliquer pour une série normale' : 'Cliquer pour une série d’échauffement'}
                aria-label={`Série ${label}, ${isWarmup ? 'échauffement' : 'normale'}. Changer le type`}
                className={cn(
                  'h-8 rounded-lg text-[14px] font-semibold transition-colors hover:bg-white/[0.06]',
                  isWarmup ? 'text-amber-300/90' : 'text-fg',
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
                className="truncate text-left text-[13px] tabular-nums text-subtle transition-colors enabled:hover:text-fg"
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
                  'flex size-9 items-center justify-center rounded-lg transition-[background-color,transform] duration-200 active:scale-90 disabled:opacity-30',
                  set.done ? 'bg-accent text-canvas' : 'bg-white/[0.06] text-subtle hover:text-fg',
                )}
              >
                <Check className="size-4" strokeWidth={2.5} />
              </button>
              <button
                type="button"
                role="cell"
                onClick={() => onChange({ ...entry, sets: entry.sets.filter((s) => s.id !== set.id) })}
                aria-label={`Supprimer la série ${label}`}
                className="flex size-7 items-center justify-center rounded-full text-subtle transition-colors hover:text-red-400"
              >
                <X className="size-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <Button variant="ghost" size="sm" onClick={addSet} className="mt-2 w-full rounded-xl bg-white/[0.04]">
        <Plus className="size-3.5" aria-hidden />
        Ajouter une série
      </Button>
    </section>
  );
}
