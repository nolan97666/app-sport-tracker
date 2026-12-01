import { ActionBar } from '../../../components/ui/ActionBar';
import { useGoBack } from '../../../hooks/useGoBack';
import { useIsMobile } from '../../../hooks/useMediaQuery';
import { Check, Dumbbell, Plus, SearchX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackLink } from '../../../components/BackLink';
import { Button } from '../../../components/ui/Button';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Field, NumberInput, TextArea, TextInput } from '../../../components/ui/Field';
import { getPreviousSession } from '../../../domain/strength/performance';
import { useCompletedWorkouts, useExerciseCatalog, useWorkout } from '../../../hooks/data/useStrengthData';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import {
  buildExerciseFromHistory,
  deleteWorkout,
  finishWorkout,
  saveWorkout,
} from '../../../services/workoutService';
import type { Workout, WorkoutExercise } from '../../../types/workout';
import { parseDecimal } from '../../../utils/format';
import { ExercisePickerDialog } from '../components/ExercisePickerDialog';
import { ExerciseBlock } from './ExerciseBlock';
import { RestTimer, type RestState } from './RestTimer';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';
const AUTOSAVE_DELAY = 400;

/** Logging / editing a workout. Every change is saved to the database automatically. */
export function WorkoutEditorPage() {
  const { workoutId } = useParams();
  const stored = useWorkout(workoutId);
  const completed = useCompletedWorkouts();
  const { getExercise } = useExerciseCatalog();
  const navigate = useNavigate();
  const goBack = useGoBack();
  const isMobile = useIsMobile();

  const [draft, setDraft] = useState<Workout | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [rest, setRest] = useState<RestState | null>(null);
  const [confirm, setConfirm] = useState<'discard' | 'finish-empty' | null>(null);
  const [durationText, setDurationText] = useState('');

  useDocumentTitle(draft?.name || 'Séance');

  // Load once from the database; afterwards the local draft is the source of truth
  useEffect(() => {
    if (stored && !draft) {
      setDraft(stored);
      setDurationText(stored.durationMinutes ? String(stored.durationMinutes) : '');
    }
  }, [stored, draft]);

  /* ---------- Autosave ---------- */
  const latest = useRef<Workout | null>(null);
  const pending = useRef(false);
  const skipNext = useRef(true);
  const closed = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!draft) return;
    latest.current = draft;
    if (skipNext.current) {
      skipNext.current = false;
      return;
    }
    if (closed.current) return;
    pending.current = true;
    setSaveState('saving');
    timer.current = window.setTimeout(async () => {
      try {
        await saveWorkout(draft);
        pending.current = false;
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    }, AUTOSAVE_DELAY);
    return () => window.clearTimeout(timer.current);
  }, [draft]);

  // Flush a pending save when leaving the page
  useEffect(
    () => () => {
      if (pending.current && latest.current && !closed.current) void saveWorkout(latest.current);
    },
    [],
  );

  const update = useCallback((fn: (w: Workout) => Workout) => setDraft((d) => (d ? fn(d) : d)), []);
  const updateExercise = (id: string, next: WorkoutExercise) =>
    update((w) => ({ ...w, exercises: w.exercises.map((e) => (e.id === id ? next : e)) }));

  const moveExercise = (index: number, direction: -1 | 1) =>
    update((w) => {
      const exercises = [...w.exercises];
      const target = index + direction;
      [exercises[index], exercises[target]] = [exercises[target]!, exercises[index]!];
      return { ...w, exercises };
    });

  const addExercise = async (exerciseId: string) => {
    const entry = await buildExerciseFromHistory(exerciseId);
    update((w) => ({ ...w, exercises: [...w.exercises, entry] }));
  };

  const startRest = useCallback((seconds: number | null) => {
    if (seconds) setRest({ endsAt: Date.now() + seconds * 1000, total: seconds * 1000 });
  }, []);

  /* ---------- Actions ---------- */
  const isDraft = draft?.status === 'in_progress';
  const doneSets = draft?.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0) ?? 0;

  const close = async (action: 'finish' | 'save' | 'discard') => {
    if (!draft) return;
    // Stop autosave so it cannot overwrite the final state
    closed.current = true;
    pending.current = false;
    window.clearTimeout(timer.current);
    const withDuration = { ...draft, durationMinutes: parseDecimal(durationText) ?? draft.durationMinutes };
    if (action === 'discard') {
      await deleteWorkout(draft.id);
      navigate('/musculation', { replace: true });
      return;
    }
    const saved = action === 'finish' ? await finishWorkout(withDuration) : withDuration;
    if (action === 'save') await saveWorkout(saved);
    // "Back" must not reopen the editor
    if (action === 'save') goBack(`/musculation/seances/${draft.id}`);
    else navigate(`/musculation/seances/${draft.id}`, { replace: true });
  };

  /* ---------- Render ---------- */
  if (stored === undefined || (stored && !draft)) return null;
  if (!draft) {
    return (
      <EmptyState icon={SearchX} title="Séance introuvable" description="Cette séance n’existe pas ou a été supprimée.">
        <Button onClick={() => navigate('/musculation')}>Retour aux séances</Button>
      </EmptyState>
    );
  }

  const details = (
      <div className="grid grid-cols-2 gap-3 sm:max-w-md md:mb-6">
        <Field label="Date">
          <TextInput
            type="date"
            value={draft.date}
            onChange={(e) => e.target.value && update((w) => ({ ...w, date: e.target.value }))}
            className="[color-scheme:dark]"
          />
        </Field>
        <Field label="Durée" hint={isDraft ? 'Calculée à la fin si vide' : undefined}>
          <NumberInput
            value={durationText}
            onChange={(v) => {
              setDurationText(v);
              update((w) => ({ ...w, durationMinutes: parseDecimal(v) }));
            }}
            suffix="min"
            placeholder="—"
          />
        </Field>
      </div>
  );

  return (
    <div className="md:pb-16">
      <BackLink to="/musculation" label="Musculation" />

      <header className="mb-4 flex flex-col gap-4 md:mb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <input
            value={draft.name}
            onChange={(e) => update((w) => ({ ...w, name: e.target.value }))}
            aria-label="Nom de la séance"
            maxLength={60}
            className="min-h-12 w-full bg-transparent text-[34px] font-bold leading-[1.15] tracking-[-0.03em] outline-none placeholder:text-subtle sm:text-[36px]"
            placeholder="Nom de la séance"
          />
          <p className="mt-1 flex items-center gap-2 text-[13px] text-subtle" aria-live="polite">
            {isDraft && <ElapsedTime startedAt={draft.startedAt} />}
            {isDraft && <span aria-hidden>·</span>}
            <SaveIndicator state={saveState} />
          </p>
        </div>
        <div className="hidden shrink-0 gap-2 md:flex">
          {isDraft ? (
            <>
              <Button variant="ghost" onClick={() => setConfirm('discard')} className="hover:text-danger">
                Abandonner
              </Button>
              <Button variant="accent" onClick={() => (doneSets ? close('finish') : setConfirm('finish-empty'))}>
                <Check className="size-4" aria-hidden />
                Terminer
              </Button>
            </>
          ) : (
            <Button variant="accent" onClick={() => close('save')}>
              <Check className="size-4" aria-hidden />
              Enregistrer
            </Button>
          )}
        </div>
      </header>

      {!isMobile && details}

      {draft.exercises.length === 0 ? (
        <EmptyState compact icon={Dumbbell} title="Aucun exercice" description="Ajoutez un exercice depuis la bibliothèque pour commencer.">
          <Button variant="accent" onClick={() => setPickerOpen(true)}>
            <Plus className="size-4" aria-hidden />
            Ajouter un exercice
          </Button>
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-4">
          {draft.exercises.map((entry, index) => (
            <ExerciseBlock
              key={entry.id}
              entry={entry}
              exercise={getExercise(entry.exerciseId)}
              previous={completed ? getPreviousSession(completed, entry.exerciseId, draft) : null}
              onChange={(next) => updateExercise(entry.id, next)}
              onRemove={() => update((w) => ({ ...w, exercises: w.exercises.filter((e) => e.id !== entry.id) }))}
              onMove={(direction) => moveExercise(index, direction)}
              isFirst={index === 0}
              isLast={index === draft.exercises.length - 1}
              onSetCompleted={startRest}
            />
          ))}
          <Button onClick={() => setPickerOpen(true)} className="w-full rounded-2xl">
            <Plus className="size-4" aria-hidden />
            Ajouter un exercice
          </Button>
        </div>
      )}

      {isMobile && <div className="mt-6">{details}</div>}

      <Field label="Notes de séance" className="mt-4 md:mt-8">
        <TextArea
          value={draft.notes}
          onChange={(e) => update((w) => ({ ...w, notes: e.target.value }))}
          placeholder="Ressenti général, contexte…"
        />
      </Field>

      {isMobile && (
        <>
          {isDraft && (
            <Button variant="ghost" onClick={() => setConfirm('discard')} className="mt-4 w-full text-danger">
              Abandonner la séance
            </Button>
          )}
          <ActionBar>
            <Button size="icon" variant="ghost" onClick={() => setPickerOpen(true)} aria-label="Ajouter un exercice à la séance" className="size-12">
              <Plus className="size-6" aria-hidden />
            </Button>
            <Button variant="accent" onClick={() => (isDraft ? (doneSets ? close('finish') : setConfirm('finish-empty')) : close('save'))}>
              <Check className="size-5" aria-hidden />
              {isDraft ? 'Terminer la séance' : 'Enregistrer'}
            </Button>
          </ActionBar>
        </>
      )}

      <ExercisePickerDialog open={pickerOpen} onClose={() => setPickerOpen(false)} onPick={(e) => void addExercise(e.id)} />
      {rest && <RestTimer rest={rest} onChange={setRest} />}

      <ConfirmDialog
        open={confirm === 'discard'}
        title="Abandonner la séance ?"
        message="La séance en cours et toutes ses séries seront définitivement supprimées."
        confirmLabel="Abandonner"
        onConfirm={() => close('discard')}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'finish-empty'}
        title="Aucune série validée"
        message="Aucune série n’est cochée : elles ne compteront pas dans vos statistiques ni vos records. Terminer quand même ?"
        confirmLabel="Terminer"
        onConfirm={() => close('finish')}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  if (state === 'saving') return <span>Enregistrement…</span>;
  if (state === 'error') return <span className="text-danger">Échec de l’enregistrement</span>;
  return <span>Enregistré sur cet appareil</span>;
}

function ElapsedTime({ startedAt }: { startedAt: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const seconds = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return (
    <span className="tabular-nums text-accent">
      {h > 0 ? `${h}:` : ''}
      {String(m).padStart(h > 0 ? 2 : 1, '0')}:{String(s).padStart(2, '0')}
    </span>
  );
}
