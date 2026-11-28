import { db } from '../db/database';
import { activityTitle } from '../domain/cardio/metrics';
import { dayTotals, sortActivitiesDesc } from '../domain/cardio/stats';
import { computeIntake, EMPTY_TOTALS, sumTotals } from '../domain/nutrition';
import type { EntrySource, FoodUnit, MealType, NutritionEntry, NutritionGoals, NutritionTotals } from '../types/nutrition';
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
  quantity?: number;
  unit?: FoodUnit;
  unitGrams?: number;
  brand?: string;
  foodId?: string;
  source?: EntrySource;
}

function buildEntry(id: string | null, input: FoodInput, existing: NutritionEntry | undefined): NutritionEntry {
  const timestamp = new Date().toISOString();
  return {
    ...input,
    label: input.label.trim(),
    ...computeIntake(input.per100g, input.grams),
    id: id ?? createId(),
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
}

export async function saveFoodEntry(id: string | null, input: FoodInput): Promise<void> {
  const existing = id ? await db.nutritionEntries.get(id) : undefined;
  await db.nutritionEntries.put(buildEntry(id, input, existing));
}

/** Adds several foods at once (recipe ingredients), keeping their order. */
export async function saveFoodEntries(inputs: FoodInput[]): Promise<void> {
  const base = Date.now();
  await db.nutritionEntries.bulkPut(
    inputs.map((input, index) => {
      const entry = buildEntry(null, input, undefined);
      const createdAt = new Date(base + index).toISOString();
      return { ...entry, createdAt, updatedAt: createdAt };
    }),
  );
}

export async function deleteFoodEntry(id: string): Promise<void> {
  await db.nutritionEntries.delete(id);
}

/** Puts back a deleted entry unchanged (undo). */
export async function restoreFoodEntry(entry: NutritionEntry): Promise<void> {
  await db.nutritionEntries.put(entry);
}

export interface BurnedBreakdown {
  /** Cardio activities of the day with their calories (estimated or entered). */
  activities: Array<{ id: string; title: string; calories: number | null }>;
  cardio: number;
  /** Extra value entered by hand in the journal. */
  manual: number;
  total: number;
}

/**
 * Calories burned on a day = calories of that day's Cardio activities + extra entered by hand.
 * Information only: it is never added to the calorie goal.
 */
export async function getBurnedBreakdown(date: string): Promise<BurnedBreakdown> {
  const [activities, manualRow] = await Promise.all([
    db.cardioActivities.where('date').equals(date).toArray(),
    db.nutritionBurn.get(date),
  ]);
  const cardio = dayTotals(activities, date).calories;
  const manual = manualRow?.burnedCalories ?? 0;
  return {
    activities: sortActivitiesDesc(activities).map((a) => ({ id: a.id, title: activityTitle(a), calories: a.calories })),
    cardio,
    manual,
    total: cardio + manual,
  };
}

/** Total calories burned on a day (see `getBurnedBreakdown`). */
export async function getBurnedCalories(date: string): Promise<number> {
  return (await getBurnedBreakdown(date)).total;
}

/** Sets the extra calories burned entered by hand for a day; 0 removes the value. */
export async function saveBurnedCalories(date: string, burnedCalories: number): Promise<void> {
  if (burnedCalories > 0) await db.nutritionBurn.put({ date, burnedCalories });
  else await db.nutritionBurn.delete(date);
}

/** Removes the daily goals (the journal keeps working, gauges show "objectif non défini"). */
export async function deleteNutritionGoals(): Promise<void> {
  await db.nutritionGoals.delete('current');
}

export async function saveNutritionGoals(goals: NutritionTotals): Promise<void> {
  await db.nutritionGoals.put({ ...goals, id: 'current', updatedAt: new Date().toISOString() });
}
