import type { MacroKey, NutritionTotals } from './nutrition';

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
  /** Open Food Facts product (`id` is then the barcode). */
  off?: OffInfo;
}

export type NutriScoreGrade = 'a' | 'b' | 'c' | 'd' | 'e' | 'unknown' | 'not-applicable';

/** What Open Food Facts adds to a food, for display. */
export interface OffInfo {
  barcode: string;
  nutriscore: NutriScoreGrade | null;
  /** NOVA group 1–4 (degree of processing). */
  nova: 1 | 2 | 3 | 4 | null;
  imageUrl: string | null;
  /** Pack size as printed ("400 g"). */
  quantityLabel: string | null;
  /**
   * Values Open Food Facts does not give. They are 0 in `per100g` and must be
   * entered by the user before the food is logged: never guessed.
   */
  missing: MacroKey[];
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
