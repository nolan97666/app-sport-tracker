import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/Dialog';
import { Field, NumberInput } from '../../../components/ui/Field';
import { caloriesFromMacros } from '../../../domain/nutrition';
import { saveNutritionGoals } from '../../../services/nutritionService';
import type { MacroKey, NutritionGoals } from '../../../types/nutrition';
import { formatNumber, parseDecimal } from '../../../utils/format';

interface GoalsDialogProps {
  open: boolean;
  onClose: () => void;
  goals: NutritionGoals | null;
}

const FIELDS: ReadonlyArray<{ key: MacroKey; label: string; unit: string }> = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protéines', unit: 'g' },
  { key: 'carbs', label: 'Glucides', unit: 'g' },
  { key: 'fat', label: 'Lipides', unit: 'g' },
];

/** Daily calorie and macro targets. */
export function GoalsDialog({ open, onClose, goals }: GoalsDialogProps) {
  const [values, setValues] = useState<Record<MacroKey, string>>({ calories: '', protein: '', carbs: '', fat: '' });

  useEffect(() => {
    if (!open) return;
    setValues({
      calories: goals ? String(goals.calories) : '',
      protein: goals ? String(goals.protein).replace('.', ',') : '',
      carbs: goals ? String(goals.carbs).replace('.', ',') : '',
      fat: goals ? String(goals.fat).replace('.', ',') : '',
    });
  }, [open, goals]);

  const parsed = Object.fromEntries(FIELDS.map((f) => [f.key, parseDecimal(values[f.key])])) as Record<MacroKey, number | null>;
  const complete = FIELDS.every((f) => parsed[f.key] !== null);
  const macroKcal = caloriesFromMacros({ protein: parsed.protein ?? 0, carbs: parsed.carbs ?? 0, fat: parsed.fat ?? 0 });

  const save = async () => {
    if (!complete) return;
    await saveNutritionGoals({
      calories: parsed.calories!,
      protein: parsed.protein!,
      carbs: parsed.carbs!,
      fat: parsed.fat!,
    });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Objectifs quotidiens"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={save} disabled={!complete}>
            Enregistrer
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((f) => (
          <Field key={f.key} label={f.label}>
            <NumberInput value={values[f.key]} onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))} suffix={f.unit} placeholder="—" />
          </Field>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-subtle">
        Vos macronutriments représentent {formatNumber(macroKcal, 0)} kcal (protéines et glucides : 4 kcal/g, lipides : 9 kcal/g)
        {parsed.calories ? `, soit ${formatNumber((macroKcal / parsed.calories) * 100, 0)} % de l’objectif calorique.` : '.'}
      </p>
    </Dialog>
  );
}
