import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getFoodById } from '../../data/foods';
import { computeIntake, toGrams } from '../../domain/nutrition';
import { availableUnits, unitGramsOf } from '../../domain/recipes';
import { deleteFoodEntry, saveFoodEntry } from '../../services/nutritionService';
import type { FoodUnit, MealType, NutritionEntry } from '../../types/nutrition';
import { formatNumber, parseDecimal } from '../../utils/format';
import { Button } from '../ui/Button';
import { FoodAmountFields, NutritionPreview } from './FoodAmountFields';
import { NutritionDialog } from './NutritionDialog';

interface EntryEditDialogProps {
  entry: NutritionEntry | null;
  onClose: () => void;
}

const toText = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');

/** Change the quantity, unit or meal of a logged food, or delete it. */
export function EntryEditDialog({ entry, onClose }: EntryEditDialogProps) {
  const food = entry?.foodId ? getFoodById(entry.foodId) : undefined;
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<FoodUnit>('g');
  const [meal, setMeal] = useState<MealType>('breakfast');

  useEffect(() => {
    if (!entry) return;
    setQuantity(toText(entry.quantity ?? entry.grams));
    setUnit(entry.unit ?? 'g');
    setMeal(entry.meal);
  }, [entry]);

  if (!entry) return null;

  // Units: from the catalog food when known, else the entry's own unit + grams
  const units: FoodUnit[] = food
    ? availableUnits(food)
    : [...new Set<FoodUnit>(['g', ...(entry.unit && entry.unitGrams ? [entry.unit] : [])])];
  const unitGrams = food ? unitGramsOf(food, unit) : unit === entry.unit ? entry.unitGrams : undefined;
  const parsed = parseDecimal(quantity);
  const grams = parsed && parsed > 0 ? toGrams(parsed, unit, unitGrams) : null;
  const intake = grams ? computeIntake(entry.per100g, grams) : null;

  const changeUnit = (next: FoodUnit) => {
    // Keep the same amount of food when switching units
    const nextGrams = food ? unitGramsOf(food, next) : next === entry.unit ? entry.unitGrams : undefined;
    if (grams) setQuantity(toText(next === 'g' || next === 'ml' ? grams : grams / (nextGrams ?? 100)));
    setUnit(next);
  };

  const save = async () => {
    if (!grams || !parsed) return;
    await saveFoodEntry(entry.id, {
      date: entry.date,
      meal,
      label: entry.label,
      brand: entry.brand,
      foodId: entry.foodId,
      source: entry.source,
      per100g: entry.per100g,
      grams,
      quantity: parsed,
      unit,
      unitGrams,
    });
    onClose();
  };

  return (
    <NutritionDialog
      open
      onClose={onClose}
      title={entry.label}
      footer={
        <>
          <Button
            variant="ghost"
            className="mr-auto hover:text-red-600"
            onClick={async () => {
              await deleteFoodEntry(entry.id);
              onClose();
            }}
          >
            <Trash2 className="size-4" aria-hidden />
            Supprimer
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={save} disabled={!grams}>
            Enregistrer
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
        <FoodAmountFields
          quantity={quantity}
          onQuantityChange={setQuantity}
          unit={unit}
          units={units}
          onUnitChange={changeUnit}
          unitHint={unitGrams && unit !== 'g' && unit !== 'ml' ? `1 ${unit === 'portion' ? 'portion' : 'unité'} = ${formatNumber(unitGrams, 0)} g` : undefined}
          meal={meal}
          onMealChange={setMeal}
        />
        <NutritionPreview title={grams ? `Apport pour ${formatNumber(grams, 0)} g` : 'Indiquez une quantité'} values={intake} />
        <button type="submit" hidden />
      </form>
    </NutritionDialog>
  );
}
