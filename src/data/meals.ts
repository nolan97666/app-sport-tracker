import { Coffee, Cookie, Moon, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import type { MacroKey, MealType } from '../types/nutrition';

export const MEALS: ReadonlyArray<{ id: MealType; label: string; icon: LucideIcon }> = [
  { id: 'breakfast', label: 'Petit-déjeuner', icon: Coffee },
  { id: 'lunch', label: 'Déjeuner', icon: UtensilsCrossed },
  { id: 'dinner', label: 'Dîner', icon: Moon },
  { id: 'snack', label: 'Collations', icon: Cookie },
];

export function getMeal(id: MealType) {
  return MEALS.find((m) => m.id === id) ?? MEALS[0]!;
}

/** Meal suggested by default from the time of day. */
export function mealForTime(date = new Date()): MealType {
  const h = date.getHours();
  if (h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h >= 18 && h < 23) return 'dinner';
  return 'snack';
}

export const MACRO_LABELS: Record<MacroKey, { label: string; short: string; unit: string }> = {
  calories: { label: 'Calories', short: 'kcal', unit: 'kcal' },
  protein: { label: 'Protéines', short: 'P', unit: 'g' },
  carbs: { label: 'Glucides', short: 'G', unit: 'g' },
  fat: { label: 'Lipides', short: 'L', unit: 'g' },
};

/** Optional per-meal calorie target, as a share of the daily goal. */
export const MEAL_SHARES: Record<MealType, number> = { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 };

export function isMealType(value: string | null): value is MealType {
  return MEALS.some((m) => m.id === value);
}
