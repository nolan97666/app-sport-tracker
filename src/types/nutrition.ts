export type MacroKey = 'calories' | 'protein' | 'carbs' | 'fat';

export type NutritionTotals = Record<MacroKey, number>;

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

/** Unit a quantity is typed in. `g` and `ml` are 1:1 with grams (density ≈ 1). */
export type FoodUnit = 'g' | 'ml' | 'portion' | 'unit';

/** Where an entry comes from. `off`: Open Food Facts product, `foodId` = barcode. */
export type EntrySource = 'catalog' | 'manual' | 'recipe' | 'off';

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
  /** Canonical quantity in grams (or ml). All totals are computed from it. */
  grams: number;
  per100g: NutritionTotals;
  /** Quantity as typed by the user, in `unit` (absent on older entries: use grams). */
  quantity?: number;
  unit?: FoodUnit;
  /** Size of one portion / unit in grams, to convert `quantity` back and forth. */
  unitGrams?: number;
  brand?: string;
  foodId?: string;
  source?: EntrySource;
  createdAt: string;
  updatedAt: string;
}

/** Extra calories burned entered by hand for a day (added to the Cardio estimates, informational only). */
export interface DailyBurn {
  date: string;
  burnedCalories: number;
}

/** Progress of one nutrient against its daily goal. */
export interface NutrientProgress {
  consumed: number;
  goal: number | null;
  /** 0–1+ (can exceed 1), 0 without goal. */
  ratio: number;
  remaining: number | null;
}

/**
 * Everything the Journal and the Dashboard display for one day.
 * Computed once, in domain/nutrition.ts (`summarizeDay`).
 */
export interface DaySummary {
  totals: NutritionTotals;
  goals: NutritionTotals | null;
  /** Calories burned through sport — information only, never added to the goal. */
  burned: number;
  /** Calorie goal − calories eaten. Null without goal. */
  remaining: number | null;
  progress: Record<MacroKey, NutrientProgress>;
}
