import type {
  DaySummary,
  FoodUnit,
  MacroKey,
  NutrientProgress,
  NutritionEntry,
  NutritionTotals,
} from '../types/nutrition';

export const EMPTY_TOTALS: NutritionTotals = { calories: 0, protein: 0, carbs: 0, fat: 0 };

const round1 = (v: number) => Math.round(v * 10) / 10;

/** Intake for a quantity, from the values per 100 g. */
export function computeIntake(per100g: NutritionTotals, grams: number): NutritionTotals {
  const factor = grams / 100;
  return {
    calories: Math.round(per100g.calories * factor),
    protein: round1(per100g.protein * factor),
    carbs: round1(per100g.carbs * factor),
    fat: round1(per100g.fat * factor),
  };
}

export function sumTotals(entries: Pick<NutritionEntry, keyof NutritionTotals>[]): NutritionTotals {
  return entries.reduce<NutritionTotals>(
    (sum, e) => ({
      calories: sum.calories + e.calories,
      protein: round1(sum.protein + e.protein),
      carbs: round1(sum.carbs + e.carbs),
      fat: round1(sum.fat + e.fat),
    }),
    { ...EMPTY_TOTALS },
  );
}

/**
 * Values per 100 g from values entered for another reference quantity
 * (e.g. a personal food described "per 250 g"). Same rule as `computeIntake`, inverted.
 */
export function per100FromReference(values: NutritionTotals, referenceGrams: number): NutritionTotals {
  const factor = 100 / referenceGrams;
  const round2 = (v: number) => Math.round(v * factor * 100) / 100;
  return { calories: round2(values.calories), protein: round2(values.protein), carbs: round2(values.carbs), fat: round2(values.fat) };
}

/** Energy provided by macros (4 kcal/g protein & carbs, 9 kcal/g fat). */
export function caloriesFromMacros({ protein, carbs, fat }: Pick<NutritionTotals, 'protein' | 'carbs' | 'fat'>): number {
  return Math.round(protein * 4 + carbs * 4 + fat * 9);
}

/* ---------- Units ---------- */

export const UNIT_LABELS: Record<FoodUnit, string> = { g: 'g', ml: 'ml', portion: 'portion', unit: 'unité' };

/** Grams for a quantity typed in a unit. `unitGrams` is the size of one portion / unit. */
export function toGrams(quantity: number, unit: FoodUnit, unitGrams?: number): number {
  if (unit === 'g' || unit === 'ml') return quantity;
  return quantity * (unitGrams ?? 100);
}

/** Human readable quantity of an entry: "2 unités", "150 g". */
export function describeQuantity(entry: Pick<NutritionEntry, 'grams' | 'quantity' | 'unit'>): string {
  const quantity = entry.quantity ?? entry.grams;
  const unit = entry.unit ?? 'g';
  const value = Math.round(quantity * 10) / 10;
  const text = String(value).replace('.', ',');
  if (unit === 'g' || unit === 'ml') return `${text} ${unit}`;
  if (unit === 'portion') return `${text} portion${value > 1 ? 's' : ''}`;
  return `${text} unité${value > 1 ? 's' : ''}`;
}

/* ---------- Day summary (shared by the Journal and the Dashboard) ---------- */

export function progressOf(consumed: number, goal: number | null): NutrientProgress {
  return {
    consumed,
    goal,
    ratio: goal ? consumed / goal : 0,
    remaining: goal !== null ? goal - consumed : null,
  };
}

const MACRO_KEYS: MacroKey[] = ['calories', 'protein', 'carbs', 'fat'];

/**
 * Single place where a day is computed (Journal, Goals page and Dashboard).
 * Remaining = calorie goal − calories eaten.
 * Calories burned (sport) are reported separately and are NEVER added to the goal.
 */
export function summarizeDay(
  entries: Pick<NutritionEntry, keyof NutritionTotals>[],
  goals: NutritionTotals | null,
  burned = 0,
): DaySummary {
  const totals = sumTotals(entries);
  const progress = Object.fromEntries(
    MACRO_KEYS.map((key) => [key, progressOf(totals[key], goals?.[key] ?? null)]),
  ) as DaySummary['progress'];
  return { totals, goals, burned, remaining: progress.calories.remaining, progress };
}
