import { getFoodById } from '../data/foods';
import type { Food } from '../types/food';
import type { FoodUnit, NutritionTotals } from '../types/nutrition';
import type { Recipe, RecipeDetail, ResolvedIngredient } from '../types/recipe';
import { computeIntake, sumTotals, toGrams } from './nutrition';

/** Size in grams of one portion / unit of a food (100 g when unknown). */
export function unitGramsOf(food: Food, unit: FoodUnit): number | undefined {
  if (unit === 'portion') return food.portion.grams;
  if (unit === 'unit') return food.unit?.grams ?? food.portion.grams;
  return undefined;
}

/** Units a food can be entered in. */
export function availableUnits(food: Food): FoodUnit[] {
  const units: FoodUnit[] = [food.liquid ? 'ml' : 'g'];
  units.push('portion');
  if (food.unit) units.push('unit');
  return units;
}

export function resolveRecipe(recipe: Recipe): RecipeDetail {
  const resolved: ResolvedIngredient[] = recipe.ingredients.flatMap((ing) => {
    const food = getFoodById(ing.foodId);
    if (!food) return [];
    const grams = toGrams(ing.quantity, ing.unit, unitGramsOf(food, ing.unit));
    return [{ foodId: food.id, name: food.name, quantity: ing.quantity, unit: ing.unit, grams, nutrition: computeIntake(food.per100g, grams) }];
  });
  const total = sumTotals(resolved.map((r) => r.nutrition));
  const servings = Math.max(recipe.servings, 1);
  const perServing: NutritionTotals = {
    calories: Math.round(total.calories / servings),
    protein: Math.round((total.protein / servings) * 10) / 10,
    carbs: Math.round((total.carbs / servings) * 10) / 10,
    fat: Math.round((total.fat / servings) * 10) / 10,
  };
  const servingGrams = Math.round(resolved.reduce((sum, r) => sum + r.grams, 0) / servings);
  return { ...recipe, resolved, perServing, servingGrams };
}
