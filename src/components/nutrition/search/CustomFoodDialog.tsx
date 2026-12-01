import { useEffect, useState } from 'react';
import { per100FromReference } from '../../../domain/nutrition';
import {
  createCustomFood,
  findDuplicateCustomFood,
  updateCustomFood,
  type CustomFoodInput,
} from '../../../services/foodCatalogService';
import type { CustomFood } from '../../../types/food';
import type { MacroKey } from '../../../types/nutrition';
import { formatNumber, parseDecimal } from '../../../utils/format';
import { Button } from '../../ui/Button';
import { Field, NumberInput, TextArea, TextInput } from '../../ui/Field';
import { NutritionPreview } from '../FoodAmountFields';
import { NutritionDialog } from '../NutritionDialog';

interface CustomFoodDialogProps {
  open: boolean;
  onClose: () => void;
  /** Food to edit; creates a new personal food when absent. */
  food?: CustomFood | null;
  onSaved: (food: CustomFood, created: boolean) => void;
}

type ValuesText = Record<MacroKey, string>;
const EMPTY: ValuesText = { calories: '', protein: '', carbs: '', fat: '' };
const toText = (v: number) => String(v).replace('.', ',');

/** Create or edit a food of the personal catalog. */
export function CustomFoodDialog({ open, onClose, food, onSaved }: CustomFoodDialogProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState('100');
  const [values, setValues] = useState<ValuesText>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(food?.name ?? '');
    setBrand(food?.brand ?? '');
    setDescription(food?.description ?? '');
    setReference(food ? toText(food.referenceGrams) : '100');
    setValues(
      food
        ? {
            calories: toText(food.referenceValues.calories),
            protein: toText(food.referenceValues.protein),
            carbs: toText(food.referenceValues.carbs),
            fat: toText(food.referenceValues.fat),
          }
        : EMPTY,
    );
    setError(null);
    setSaving(false);
  }, [open, food]);

  // Any edit hides the previous validation message
  useEffect(() => setError(null), [name, brand, reference, values]);

  const referenceGrams = parseDecimal(reference);
  const calories = parseDecimal(values.calories);
  const macros = {
    protein: parseDecimal(values.protein) ?? 0,
    carbs: parseDecimal(values.carbs) ?? 0,
    fat: parseDecimal(values.fat) ?? 0,
  };
  const per100 =
    referenceGrams && referenceGrams > 0 && calories !== null
      ? per100FromReference({ calories, ...macros }, referenceGrams)
      : null;

  const save = async () => {
    if (!name.trim()) return setError('Indiquez le nom de l’aliment.');
    if (!referenceGrams || referenceGrams <= 0) return setError('La quantité de référence doit être supérieure à 0 g.');
    if (calories === null) return setError('Indiquez les calories pour la quantité de référence.');
    if (macros.protein + macros.carbs + macros.fat > referenceGrams) {
      return setError(`Protéines + glucides + lipides ne peuvent pas dépasser ${formatNumber(referenceGrams, 0)} g.`);
    }
    const input: CustomFoodInput = { name, brand, description, referenceGrams, values: { calories, ...macros } };
    if (await findDuplicateCustomFood(input, food?.id)) {
      return setError('Un aliment personnel porte déjà ce nom (et cette marque).');
    }
    setSaving(true);
    const saved = food ? await updateCustomFood(food.id, input) : await createCustomFood(input);
    onSaved(saved, !food);
  };

  const setValue = (key: MacroKey) => (v: string) => setValues((s) => ({ ...s, [key]: v }));
  const refLabel = referenceGrams ? `${formatNumber(referenceGrams, 0)} g` : 'la quantité de référence';

  return (
    <NutritionDialog
      open={open}
      onClose={onClose}
      title={food ? 'Modifier l’aliment' : 'Créer un aliment personnalisé'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={save} disabled={saving}>
            {food ? 'Enregistrer' : 'Créer l’aliment'}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <Field label="Nom de l’aliment">
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Gâteau maison" maxLength={80} autoFocus={window.matchMedia('(pointer: fine)').matches} required />
          </Field>
          <Field label="Marque (facultatif)">
            <TextInput value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="—" maxLength={40} />
          </Field>
        </div>

        <Field label="Description (facultatif)">
          <TextArea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Recette, ingrédients, remarque…" maxLength={300} className="min-h-16" />
        </Field>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-[13px] font-medium text-muted">Valeurs nutritionnelles</legend>
          <Field label="Quantité de référence" hint="Les valeurs ci-dessous correspondent à cette quantité.">
            <NumberInput value={reference} onChange={setReference} suffix="g" placeholder="100" />
          </Field>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Calories">
              <NumberInput value={values.calories} onChange={setValue('calories')} suffix="kcal" placeholder="—" />
            </Field>
            <Field label="Protéines">
              <NumberInput value={values.protein} onChange={setValue('protein')} suffix="g" placeholder="0" />
            </Field>
            <Field label="Glucides">
              <NumberInput value={values.carbs} onChange={setValue('carbs')} suffix="g" placeholder="0" />
            </Field>
            <Field label="Lipides">
              <NumberInput value={values.fat} onChange={setValue('fat')} suffix="g" placeholder="0" />
            </Field>
          </div>
        </fieldset>

        {referenceGrams !== 100 && <NutritionPreview title={`Équivalent pour 100 g (valeurs saisies pour ${refLabel})`} values={per100} />}

        {error && (
          <p className="rounded-2xl bg-danger/10 px-4 py-3 text-[14px] text-danger" role="alert">
            {error}
          </p>
        )}
        <button type="submit" hidden />
      </form>
    </NutritionDialog>
  );
}
