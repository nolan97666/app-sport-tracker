export type MacroKey = 'calories' | 'protein' | 'carbs' | 'fat';

export type NutritionTotals = Record<MacroKey, number>;

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

/** Daily targets, edited from the Nutrition module. */
export interface NutritionGoals extends NutritionTotals {
  id: 'current';
  updatedAt: string;
}

/**
 * One food eaten during a meal.
 * The user enters the values per 100 g (from the label) and the quantity;
 * the totals (calories, protein, carbs, fat) are computed and stored.
 */
export interface NutritionEntry extends NutritionTotals {
  id: string;
  date: string;
  meal: MealType;
  label: string;
  grams: number;
  per100g: NutritionTotals;
  createdAt: string;
  updatedAt: string;
}
