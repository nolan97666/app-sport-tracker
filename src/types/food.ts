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

/** A food of the (demo) catalog. Values are per 100 g / 100 ml. */
export interface Food {
  id: string;
  name: string;
  brand?: string;
  category: FoodCategory;
  per100g: NutritionTotals;
  /** Reference portion shown in search results. */
  portion: { label: string; grams: number };
  /** One countable unit ("1 œuf"), when it makes sense. */
  unit?: { label: string; grams: number };
  /** Liquids can be entered in ml. */
  liquid?: boolean;
}
