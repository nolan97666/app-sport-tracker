import { FOODS, getFoodById } from '../data/foods';
import type { Food, FoodCategory } from '../types/food';

/**
 * Food catalog access. Today: an in-memory demo list.
 * Later: Oracle. The signatures are async so the swap does not touch the UI.
 */

export interface FoodSearchOptions {
  query: string;
  category?: FoodCategory | null;
  /** Keep only foods with at least this many grams of protein per 100 g. */
  highProtein?: boolean;
  /** Keep only foods under this many kcal per 100 g. */
  lowCalorie?: boolean;
}

const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').toLowerCase().trim();

export async function searchFoods({ query, category, highProtein, lowCalorie }: FoodSearchOptions): Promise<Food[]> {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return FOODS.filter((food) => {
    if (category && food.category !== category) return false;
    if (highProtein && food.per100g.protein < 15) return false;
    if (lowCalorie && food.per100g.calories > 100) return false;
    if (terms.length === 0) return true;
    const haystack = normalize(`${food.name} ${food.brand ?? ''}`);
    return terms.every((term) => haystack.includes(term));
  })
    .map((food) => ({ food, starts: terms.length > 0 && normalize(food.name).startsWith(terms[0]!) ? 0 : 1 }))
    .sort((a, b) => a.starts - b.starts || a.food.name.localeCompare(b.food.name, 'fr'))
    .map((r) => r.food);
}

export async function getFood(id: string): Promise<Food | null> {
  return getFoodById(id) ?? null;
}
