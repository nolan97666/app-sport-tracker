import { Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeIntake, toGrams, UNIT_LABELS } from '../../../domain/nutrition';
import { availableUnits, unitGramsOf } from '../../../domain/recipes';
import { saveFoodEntry } from '../../../services/nutritionService';
import type { CustomFood, Food } from '../../../types/food';
import type { FoodUnit, MealType } from '../../../types/nutrition';
import { formatNumber, parseDecimal } from '../../../utils/format';
import { Button } from '../../ui/Button';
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

/** Pick quantity, unit and meal for a catalog food, then add it to the journal. */
export function FoodDetailDialog({ food, date, initialMeal, onClose, onAdded, onEdit, onDelete }: FoodDetailDialogProps) {
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<FoodUnit>('g');
  const [meal, setMeal] = useState<MealType>(initialMeal);

  // Grams by default (ml for drinks), pre-filled with the reference portion — freely editable
  useEffect(() => {
    if (!food) return;
    setUnit(food.liquid ? 'ml' : 'g');
    setQuantity(toText(food.portion.grams));
    setMeal(initialMeal);
  }, [food, initialMeal]);

  if (!food) return null;
  const custom = food.isCustom ? (food as CustomFood) : null;

  const base = food.liquid ? 'ml' : 'g';
  const unitGrams = unitGramsOf(food, unit);
  const parsed = parseDecimal(quantity);
  const grams = parsed && parsed > 0 ? toGrams(parsed, unit, unitGrams) : null;
  const intake = grams ? computeIntake(food.per100g, grams) : null;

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
    if (!grams || !parsed) return;
    await saveFoodEntry(null, {
      date,
      meal,
      label: food.name,
      brand: food.brand,
      foodId: food.id,
      source: 'catalog',
      per100g: food.per100g,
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
          <Button variant="accent" onClick={add} disabled={!grams}>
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
        <p className="-mt-1 text-[13px] text-muted">
          {food.brand ? `${food.brand} · ` : ''}Pour 100 {base} : {formatNumber(food.per100g.calories, 0)} kcal · P{' '}
          {formatNumber(food.per100g.protein, 1)} g · G {formatNumber(food.per100g.carbs, 1)} g · L {formatNumber(food.per100g.fat, 1)} g
          <span className="block text-[11px] text-subtle">
            {custom
              ? `Valeurs saisies pour ${formatNumber(custom.referenceGrams, 0)} g : ${formatNumber(custom.referenceValues.calories, 0)} kcal.`
              : 'Valeurs de démonstration, indicatives.'}
          </span>
        </p>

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
        <button type="submit" hidden />
      </form>
    </NutritionDialog>
  );
}
