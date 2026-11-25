import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/Dialog';
import { Field, Select, TextArea, TextInput } from '../../../components/ui/Field';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { EQUIPMENT_LABELS, EQUIPMENTS, MUSCLE_GROUPS, MUSCLE_LABELS, TYPE_LABELS } from '../../../data/exercises/labels';
import { createCustomExercise, updateCustomExercise, type CustomExerciseInput } from '../../../services/exerciseService';
import type { Equipment, Exercise, ExerciseType, MuscleGroup } from '../../../types/exercise';
import { cn } from '../../../utils/cn';

interface ExerciseFormDialogProps {
  open: boolean;
  onClose: () => void;
  /** Exercise to edit; creates a new one when absent. */
  exercise?: Exercise;
  onSaved?: (id: string) => void;
}

const EMPTY: CustomExerciseInput = {
  name: '',
  primaryMuscle: 'chest',
  secondaryMuscles: [],
  equipment: 'barbell',
  type: 'compound',
  description: '',
  instructions: [],
};

/** Create or edit a custom exercise. */
export function ExerciseFormDialog({ open, onClose, exercise, onSaved }: ExerciseFormDialogProps) {
  const [form, setForm] = useState<CustomExerciseInput>(EMPTY);
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    if (!open) return;
    const initial = exercise ?? EMPTY;
    setForm({ ...EMPTY, ...initial });
    setInstructions(initial.instructions.join('\n'));
  }, [open, exercise]);

  const set = <K extends keyof CustomExerciseInput>(key: K, value: CustomExerciseInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const toggleSecondary = (muscle: MuscleGroup) =>
    set(
      'secondaryMuscles',
      form.secondaryMuscles.includes(muscle)
        ? form.secondaryMuscles.filter((m) => m !== muscle)
        : [...form.secondaryMuscles, muscle],
    );

  const save = async () => {
    const input: CustomExerciseInput = {
      ...form,
      name: form.name.trim(),
      description: form.description.trim(),
      secondaryMuscles: form.secondaryMuscles.filter((m) => m !== form.primaryMuscle),
      instructions: instructions.split('\n').map((l) => l.trim()).filter(Boolean),
    };
    if (!input.name) return;
    if (exercise) {
      await updateCustomExercise(exercise.id, input);
      onSaved?.(exercise.id);
    } else {
      const created = await createCustomExercise(input);
      onSaved?.(created.id);
    }
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={exercise ? 'Modifier l’exercice' : 'Nouvel exercice'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={save} disabled={!form.name.trim()}>
            Enregistrer
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Field label="Nom">
          <TextInput value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex. Rowing Meadows" autoFocus maxLength={80} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Muscle principal">
            <Select value={form.primaryMuscle} onChange={(e) => set('primaryMuscle', e.target.value as MuscleGroup)}>
              {MUSCLE_GROUPS.map((m) => (
                <option key={m} value={m}>
                  {MUSCLE_LABELS[m]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Matériel">
            <Select value={form.equipment} onChange={(e) => set('equipment', e.target.value as Equipment)}>
              {EQUIPMENTS.map((eq) => (
                <option key={eq} value={eq}>
                  {EQUIPMENT_LABELS[eq]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-muted">Muscles secondaires</span>
          <div className="flex flex-wrap gap-1.5">
            {MUSCLE_GROUPS.filter((m) => m !== form.primaryMuscle).map((muscle) => {
              const active = form.secondaryMuscles.includes(muscle);
              return (
                <button
                  key={muscle}
                  type="button"
                  onClick={() => toggleSecondary(muscle)}
                  aria-pressed={active}
                  className={cn(
                    'h-8 rounded-full px-3 text-[13px] font-medium transition-colors',
                    active ? 'bg-fg text-canvas' : 'bg-white/[0.06] text-muted hover:text-fg',
                  )}
                >
                  {MUSCLE_LABELS[muscle]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-muted">Type</span>
          <SegmentedControl<ExerciseType>
            label="Type d’exercice"
            value={form.type}
            onChange={(v) => set('type', v)}
            options={(Object.keys(TYPE_LABELS) as ExerciseType[]).map((t) => ({ value: t, label: TYPE_LABELS[t] }))}
          />
        </div>

        <Field label="Description">
          <TextArea value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Courte description" />
        </Field>
        <Field label="Instructions" hint="Une étape par ligne.">
          <TextArea value={instructions} onChange={(e) => setInstructions(e.target.value)} className="min-h-28" />
        </Field>
      </div>
    </Dialog>
  );
}
