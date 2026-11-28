import { db } from '../db/database';
import { FOODS, getFoodById } from '../data/foods';
import { per100FromReference } from '../domain/nutrition';
import type { CustomFood, Food, FoodCategory } from '../types/food';
import type { NutritionTotals } from '../types/nutrition';
import { createId } from '../utils/id';

/**
 * Food catalog access: the demo list (in memory) + the user's personal foods (database).
 * Later: Oracle. The signatures are async so the swap does not touch the UI.
 */

export interface FoodSearchOptions {
  query: string;
  category?: FoodCategory | null;
  /** Keep only foods with at least this many grams of protein per 100 g. */
  highProtein?: boolean;
  /** Keep only foods under this many kcal per 100 g. */
  lowCalorie?: boolean;
  /** Keep only the user's personal foods. */
  personalOnly?: boolean;
}

const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').toLowerCase().trim();

export async function searchFoods({ query, category, highProtein, lowCalorie, personalOnly }: FoodSearchOptions): Promise<Food[]> {
  const custom = await db.customFoods.toArray();
  const pool: Food[] = personalOnly ? custom : [...custom, ...FOODS];
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return pool
    .filter((food) => {
      if (category && food.category !== category) return false;
      if (highProtein && food.per100g.protein < 15) return false;
      if (lowCalorie && food.per100g.calories > 100) return false;
      if (terms.length === 0) return true;
      const haystack = normalize(`${food.name} ${food.brand ?? ''}`);
      return terms.every((term) => haystack.includes(term));
    })
    .map((food) => ({ food, starts: terms.length > 0 && normalize(food.name).startsWith(terms[0]!) ? 0 : 1 }))
    // Name matches first, then personal foods before the demo catalog, then alphabetical
    .sort(
      (a, b) =>
        a.starts - b.starts ||
        Number(Boolean(b.food.isCustom)) - Number(Boolean(a.food.isCustom)) ||
        a.food.name.localeCompare(b.food.name, 'fr'),
    )
    .map((r) => r.food);
}

export async function getFood(id: string): Promise<Food | null> {
  return getFoodById(id) ?? (await db.customFoods.get(id)) ?? null;
}

/* ---------- Personal catalog ---------- */

export interface CustomFoodInput {
  name: string;
  brand: string;
  description: string;
  referenceGrams: number;
  /** Values for `referenceGrams`. */
  values: NutritionTotals;
}

export function listCustomFoods(): Promise<CustomFood[]> {
  return db.customFoods.orderBy('name').toArray();
}

/** Another personal food with the same name and brand (case/accent-insensitive). */
export async function findDuplicateCustomFood(input: Pick<CustomFoodInput, 'name' | 'brand'>, exceptId?: string) {
  const key = normalize(`${input.name}|${input.brand}`);
  const all = await db.customFoods.toArray();
  return all.find((f) => f.id !== exceptId && normalize(`${f.name}|${f.brand ?? ''}`) === key) ?? null;
}

function toRecord(id: string, input: CustomFoodInput, createdAt: string): CustomFood {
  const referenceGrams = input.referenceGrams;
  return {
    id,
    name: input.name.trim(),
    brand: input.brand.trim() || undefined,
    description: input.description.trim(),
    category: 'custom',
    isCustom: true,
    referenceGrams,
    referenceValues: input.values,
    per100g: per100FromReference(input.values, referenceGrams),
    portion: { label: `${referenceGrams} g`, grams: referenceGrams },
    createdAt,
    updatedAt: new Date().toISOString(),
  };
}

export async function createCustomFood(input: CustomFoodInput): Promise<CustomFood> {
  const food = toRecord(`food-${createId()}`, input, new Date().toISOString());
  await db.customFoods.add(food);
  return food;
}

/** Updates a personal food. Meals already logged keep the values they were saved with. */
export async function updateCustomFood(id: string, input: CustomFoodInput): Promise<CustomFood> {
  const existing = await db.customFoods.get(id);
  if (!existing) throw new Error('Aliment introuvable');
  const food = toRecord(id, input, existing.createdAt);
  await db.customFoods.put(food);
  return food;
}

/** Removes a food from the personal catalog. Logged meals are not touched. */
export async function deleteCustomFood(id: string): Promise<void> {
  await db.customFoods.delete(id);
}
