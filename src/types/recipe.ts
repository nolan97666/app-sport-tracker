import type { FoodUnit, MealType, NutritionTotals } from './nutrition';

export type RecipeCategory = MealType | 'vegetarian' | 'high-protein';

export interface RecipeIngredient {
  foodId: string;
  quantity: number;
  unit: FoodUnit;
}

/** A demo recipe. Nutrition is derived from its ingredients (domain/recipes.ts). */
export interface Recipe {
  id: string;
  name: string;
  description: string;
  categories: RecipeCategory[];
  emoji: string;
  /** Tailwind gradient classes for the illustration. */
  gradient: string;
  prepMinutes: number;
  servings: number;
  ingredients: RecipeIngredient[];
  steps: string[];
}

export interface ResolvedIngredient {
  foodId: string;
  name: string;
  quantity: number;
  unit: FoodUnit;
  grams: number;
  nutrition: NutritionTotals;
}

/** Recipe with its computed values, per serving. */
export interface RecipeDetail extends Recipe {
  resolved: ResolvedIngredient[];
  perServing: NutritionTotals;
  servingGrams: number;
}
