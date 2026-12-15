import { Pencil, TriangleAlert, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeIntake, toGrams, UNIT_LABELS } from '../../../domain/nutrition';
import { availableUnits, unitGramsOf } from '../../../domain/recipes';
import { saveFoodEntry } from '../../../services/nutritionService';
import type { CustomFood, Food } from '../../../types/food';
import type { FoodUnit, MacroKey, MealType, NutritionTotals } from '../../../types/nutrition';
import { formatNumber, parseDecimal } from '../../../utils/format';
import { Button } from '../../ui/Button';
import { Field, NumberInput } from '../../ui/Field';
import { NutriScoreBadge, OffAttribution, OffThumbnail } from '../off/OffBits';
import { FoodAmountFields, NutritionPreview } from '../FoodAmountFields';
import { NutritionDialog } from '../NutritionDialog';

interface FoodDetailDialogProps {
  food: Food | null;
  date: string;
  initialMeal: MealType;
  onClose: () => void;
  onAdded: (food: Food, meal: MealType) => void;
  /** Personal foods only. */
  onEdit?: (food: CustomFood) => void;
  onDelete?: (food: CustomFood) => void;
}

const toText = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');

const MACRO_FIELDS: Record<MacroKey, { label: string; unit: string }> = {
  calories: { label: 'Énergie', unit: 'kcal' },
  protein: { label: 'Protéines', unit: 'g' },
  carbs: { label: 'Glucides', unit: 'g' },
  fat: { label: 'Lipides', unit: 'g' },
};

/** Pick quantity, unit and meal for a catalog food, then add it to the journal. */
export function FoodDetailDialog({ food, date, initialMeal, onClose, onAdded, onEdit, onDelete }: FoodDetailDialogProps) {
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<FoodUnit>('g');
  const [meal, setMeal] = useState<MealType>(initialMeal);
  /** Open Food Facts values missing from the product, typed by the user (per 100 g). */
  const [completed, setCompleted] = useState<Partial<Record<MacroKey, string>>>({});

  // Grams by default (ml for drinks), pre-filled with the reference portion — freely editable
  useEffect(() => {
    if (!food) return;
    setUnit(food.liquid ? 'ml' : 'g');
    setQuantity(toText(food.portion.grams));
    setMeal(initialMeal);
    setCompleted({});
  }, [food, initialMeal]);

  if (!food) return null;
  const custom = food.isCustom ? (food as CustomFood) : null;
  const off = food.off;
  const missing = off?.missing ?? [];

  // Missing values must be typed in: nothing is logged with a guessed 0
  const per100g: NutritionTotals = { ...food.per100g };
  let complete = true;
  for (const key of missing) {
    const value = parseDecimal(completed[key] ?? '');
    if (value === null || value < 0) complete = false;
    else per100g[key] = value;
  }

  const base = food.liquid ? 'ml' : 'g';
  const unitGrams = unitGramsOf(food, unit);
  const parsed = parseDecimal(quantity);
  const grams = parsed && parsed > 0 ? toGrams(parsed, unit, unitGrams) : null;
  const intake = grams && complete ? computeIntake(per100g, grams) : null;

  const changeUnit = (next: FoodUnit) => {
    const nextGrams = unitGramsOf(food, next);
    if (grams) setQuantity(toText(next === 'g' || next === 'ml' ? grams : grams / (nextGrams ?? 100)));
    setUnit(next);
  };

  const hint =
    unit === 'portion'
      ? `1 portion = ${food.portion.label} (${formatNumber(food.portion.grams, 0)} ${base})`
      : unit === 'unit' && food.unit
        ? `1 unité = ${food.unit.label} (${formatNumber(food.unit.grams, 0)} ${base})`
        : undefined;

  const add = async () => {
    if (!grams || !parsed || !complete) return;
    await saveFoodEntry(null, {
      date,
      meal,
      label: food.name,
      brand: food.brand,
      // Open Food Facts: the barcode; the entry keeps its own copy of the values
      foodId: food.id,
      source: off ? 'off' : 'catalog',
      per100g,
      grams,
      quantity: parsed,
      unit,
      unitGrams,
    });
    onAdded(food, meal);
  };

  return (
    <NutritionDialog
      open
      onClose={onClose}
      title={food.name}
      footer={
        <>
          {custom && (
            <div className="mr-auto flex gap-1">
              <Button size="icon" variant="ghost" onClick={() => onEdit?.(custom)} aria-label="Modifier l’aliment personnel">
                <Pencil className="size-4" />
              </Button>
              <Button size="icon" variant="ghost" onClick={() => onDelete?.(custom)} aria-label="Supprimer l’aliment personnel" className="hover:text-danger">
                <Trash2 className="size-4" />
              </Button>
            </div>
          )}
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={add} disabled={!grams || !complete}>
            Ajouter au journal
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void add();
        }}
      >
        {custom && (
          <div className="-mt-1 flex flex-col gap-1">
            <span className="self-start rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
              Personnel
            </span>
            {custom.description && <p className="text-[13px] text-muted">{custom.description}</p>}
          </div>
        )}
        {off && (
          <div className="-mt-1 flex items-center gap-3">
            <OffThumbnail src={off.imageUrl} className="size-16" />
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <NutriScoreBadge grade={off.nutriscore} size="md" />
                {off.nova && (
                  <span className="rounded-md bg-white/[0.06] px-2 py-1 text-[12px] font-semibold text-muted" title="Groupe NOVA : degré de transformation">
                    NOVA {off.nova}
                  </span>
                )}
              </div>
              <p className="truncate text-[12px] text-subtle">
                {off.quantityLabel ? `${off.quantityLabel} · ` : ''}Code-barres {off.barcode}
              </p>
            </div>
          </div>
        )}

        <p className="-mt-1 text-[13px] text-muted">
          {food.brand ? `${food.brand} · ` : ''}Pour 100 {base} :{' '}
          {(['calories', 'protein', 'carbs', 'fat'] as const)
            .map((key) => {
              const value = missing.includes(key) ? '?' : formatNumber(food.per100g[key], key === 'calories' ? 0 : 1);
              return key === 'calories' ? `${value} kcal` : `${key === 'protein' ? 'P' : key === 'carbs' ? 'G' : 'L'} ${value} g`;
            })
            .join(' · ')}
          <span className="block text-[11px] text-subtle">
            {custom
              ? `Valeurs saisies pour ${formatNumber(custom.referenceGrams, 0)} g : ${formatNumber(custom.referenceValues.calories, 0)} kcal.`
              : off
                ? 'Valeurs Open Food Facts, contribuées par les utilisateurs : vérifie-les sur l’emballage.'
                : 'Valeurs de démonstration, indicatives.'}
          </span>
        </p>

        {missing.length > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-300/40 bg-amber-300/[0.06] p-4">
            <p className="flex items-start gap-2 text-[13px] text-fg">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden />
              <span>
                Open Food Facts n’indique pas{' '}
                {missing.map((key) => MACRO_FIELDS[key].label.toLowerCase()).join(', ')} pour ce produit. Complète
                {missing.length > 1 ? '-les' : '-la'} avec l’étiquette (pour 100 {base}) pour pouvoir l’ajouter.
              </span>
            </p>
            <div className="grid grid-cols-2 gap-3">
              {missing.map((key) => (
                <Field key={key} label={`${MACRO_FIELDS[key].label} / 100 ${base}`}>
                  <NumberInput
                    value={completed[key] ?? ''}
                    onChange={(value) => setCompleted((c) => ({ ...c, [key]: value }))}
                    suffix={MACRO_FIELDS[key].unit}
                    inputMode="decimal"
                    placeholder="À compléter"
                  />
                </Field>
              ))}
            </div>
          </div>
        )}

        <FoodAmountFields
          quantity={quantity}
          onQuantityChange={setQuantity}
          unit={unit}
          units={availableUnits(food)}
          onUnitChange={changeUnit}
          unitHint={hint}
          meal={meal}
          onMealChange={setMeal}
        />

        <NutritionPreview
          title={
            grams && parsed
              ? `Apport pour ${toText(parsed)} ${UNIT_LABELS[unit]}${unit === 'g' || unit === 'ml' ? '' : ` (${formatNumber(grams, 0)} ${base})`}`
              : 'Indiquez une quantité'
          }
          values={intake}
        />
        {off && <OffAttribution />}
        <button type="submit" hidden />
      </form>
    </NutritionDialog>
  );
}
