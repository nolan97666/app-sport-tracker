import { useState } from 'react';
import { MEALS } from '../../../data/meals';
import { computeIntake } from '../../../domain/nutrition';
import { saveFoodEntry } from '../../../services/nutritionService';
import type { MacroKey, MealType } from '../../../types/nutrition';
import { parseDecimal } from '../../../utils/format';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { Field, NumberInput, TextInput } from '../../ui/Field';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { NutritionPreview } from '../FoodAmountFields';

interface ManualFoodFormProps {
  date: string;
  initialMeal: MealType;
  onAdded: (label: string, meal: MealType) => void;
}

type Per100Text = Record<MacroKey, string>;
const EMPTY: Per100Text = { calories: '', protein: '', carbs: '', fat: '' };
const MEAL_OPTIONS = MEALS.map((m) => ({ value: m.id, label: m.id === 'snack' ? 'Collation' : m.label }));

/** Food that is not in the catalog: name, quantity and values per 100 g (from the label). */
export function ManualFoodForm({ date, initialMeal, onAdded }: ManualFoodFormProps) {
  const [label, setLabel] = useState('');
  const [brand, setBrand] = useState('');
  const [grams, setGrams] = useState('');
  const [per100, setPer100] = useState<Per100Text>(EMPTY);
  const [meal, setMeal] = useState<MealType>(initialMeal);
  const [error, setError] = useState<string | null>(null);

  const parsedGrams = parseDecimal(grams);
  const calories = parseDecimal(per100.calories);
  const macros = { protein: parseDecimal(per100.protein) ?? 0, carbs: parseDecimal(per100.carbs) ?? 0, fat: parseDecimal(per100.fat) ?? 0 };
  const intake = parsedGrams && calories !== null ? computeIntake({ calories, ...macros }, parsedGrams) : null;

  const save = async () => {
    if (!label.trim()) return setError('Indiquez le nom de l’aliment.');
    if (!parsedGrams || parsedGrams <= 0) return setError('Indiquez la quantité en grammes.');
    if (calories === null) return setError('Indiquez les calories pour 100 g.');
    if (macros.protein + macros.carbs + macros.fat > 100) return setError('Protéines + glucides + lipides ne peuvent pas dépasser 100 g pour 100 g.');
    await saveFoodEntry(null, {
      date,
      meal,
      label,
      brand: brand.trim() || undefined,
      source: 'manual',
      grams: parsedGrams,
      quantity: parsedGrams,
      unit: 'g',
      per100g: { calories, ...macros },
    });
    onAdded(label.trim(), meal);
    setLabel('');
    setBrand('');
    setGrams('');
    setPer100(EMPTY);
    setError(null);
  };

  const setMacro = (key: MacroKey) => (value: string) => {
    setPer100((p) => ({ ...p, [key]: value }));
    setError(null);
  };

  return (
    <Card>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-muted">Repas</span>
          <SegmentedControl<MealType> label="Repas" options={MEAL_OPTIONS} value={meal} onChange={setMeal} className="self-start" />
        </div>
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
          <Field label="Aliment">
            <TextInput value={label} onChange={(e) => (setLabel(e.target.value), setError(null))} placeholder="Ex. Granola maison" maxLength={80} />
          </Field>
          <Field label="Marque (facultatif)">
            <TextInput value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="—" maxLength={40} />
          </Field>
          <Field label="Quantité">
            <NumberInput value={grams} onChange={(v) => (setGrams(v), setError(null))} suffix="g" placeholder="100" />
          </Field>
        </div>
        <fieldset>
          <legend className="mb-2 text-[13px] font-medium text-muted">Valeurs nutritionnelles pour 100 g (étiquette)</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Calories">
              <NumberInput value={per100.calories} onChange={setMacro('calories')} suffix="kcal" placeholder="—" />
            </Field>
            <Field label="Protéines">
              <NumberInput value={per100.protein} onChange={setMacro('protein')} suffix="g" placeholder="0" />
            </Field>
            <Field label="Glucides">
              <NumberInput value={per100.carbs} onChange={setMacro('carbs')} suffix="g" placeholder="0" />
            </Field>
            <Field label="Lipides">
              <NumberInput value={per100.fat} onChange={setMacro('fat')} suffix="g" placeholder="0" />
            </Field>
          </div>
        </fieldset>
        <NutritionPreview title={parsedGrams ? `Apport pour ${parsedGrams} g` : 'Apport pour la quantité saisie'} values={intake} />
        {error && (
          <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-[14px] text-red-700" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" variant="accent" className="self-end">
          Ajouter au journal
        </Button>
      </form>
    </Card>
  );
}
