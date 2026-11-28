import type { NutritionTotals } from './nutrition';

export type FoodCategory =
  | 'cereals'
  | 'protein'
  | 'dairy'
  | 'fruit'
  | 'vegetable'
  | 'fat'
  | 'snack'
  | 'drink'
  | 'supplement';

/** A food of the catalog (demo list or personal). Values are per 100 g / 100 ml. */
export interface Food {
  id: string;
  name: string;
  brand?: string;
  /** `custom` for the user's own foods. */
  category: FoodCategory | 'custom';
  per100g: NutritionTotals;
  /** Reference portion shown in search results. */
  portion: { label: string; grams: number };
  /** One countable unit ("1 œuf"), when it makes sense. */
  unit?: { label: string; grams: number };
  /** Liquids can be entered in ml. */
  liquid?: boolean;
  /** true for foods created by the user (personal catalog). */
  isCustom?: boolean;
}

/**
 * A food created by the user, stored in the database.
 * Values are entered for `referenceGrams` (100 g by default) and normalized to `per100g`.
 */
export interface CustomFood extends Food {
  category: 'custom';
  isCustom: true;
  description: string;
  referenceGrams: number;
  /** Values as entered, for `referenceGrams`. */
  referenceValues: NutritionTotals;
  createdAt: string;
  updatedAt: string;
}
