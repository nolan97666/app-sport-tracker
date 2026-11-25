import { db } from '../db/database';
import { computeIntake, EMPTY_TOTALS, sumTotals } from '../domain/nutrition';
import type { MealType, NutritionEntry, NutritionGoals, NutritionTotals } from '../types/nutrition';
import { createId } from '../utils/id';

export { EMPTY_TOTALS };

/* ---------- Read ---------- */

export async function listEntriesForDate(date: string): Promise<NutritionEntry[]> {
  const entries = await db.nutritionEntries.where('date').equals(date).toArray();
  return entries.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function getDailyTotals(date: string): Promise<{ totals: NutritionTotals; entryCount: number }> {
  const entries = await listEntriesForDate(date);
  return { totals: sumTotals(entries), entryCount: entries.length };
}

/** ISO days that have at least one food logged. */
export async function listLoggedDates(): Promise<string[]> {
  return (await db.nutritionEntries.orderBy('date').uniqueKeys()) as string[];
}

/** Daily goals, or null while they have not been defined. */
export async function getNutritionGoals(): Promise<NutritionGoals | null> {
  return (await db.nutritionGoals.get('current')) ?? null;
}

export interface RecentFood {
  label: string;
  per100g: NutritionTotals;
  grams: number;
}

/**
 * Foods already entered by the user, most recent first (one per name).
 * Derived from the journal itself — there is no food database.
 */
export async function listRecentFoods(limit = 30): Promise<RecentFood[]> {
  const entries = await db.nutritionEntries.toArray();
  entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const seen = new Map<string, RecentFood>();
  for (const e of entries) {
    const key = e.label.trim().toLowerCase();
    if (!seen.has(key)) seen.set(key, { label: e.label, per100g: e.per100g, grams: e.grams });
    if (seen.size >= limit) break;
  }
  return [...seen.values()];
}

/* ---------- Write ---------- */

export interface FoodInput {
  date: string;
  meal: MealType;
  label: string;
  grams: number;
  per100g: NutritionTotals;
}

export async function saveFoodEntry(id: string | null, input: FoodInput): Promise<void> {
  const timestamp = new Date().toISOString();
  const existing = id ? await db.nutritionEntries.get(id) : undefined;
  await db.nutritionEntries.put({
    ...input,
    label: input.label.trim(),
    ...computeIntake(input.per100g, input.grams),
    id: id ?? createId(),
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
  });
}

export async function deleteFoodEntry(id: string): Promise<void> {
  await db.nutritionEntries.delete(id);
}

export async function saveNutritionGoals(goals: NutritionTotals): Promise<void> {
  await db.nutritionGoals.put({ ...goals, id: 'current', updatedAt: new Date().toISOString() });
}
