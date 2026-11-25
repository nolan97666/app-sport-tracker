import type { NutritionEntry, NutritionTotals } from '../types/nutrition';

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

/** Energy provided by macros (4 kcal/g protein & carbs, 9 kcal/g fat). */
export function caloriesFromMacros({ protein, carbs, fat }: Pick<NutritionTotals, 'protein' | 'carbs' | 'fat'>): number {
  return Math.round(protein * 4 + carbs * 4 + fat * 9);
}
