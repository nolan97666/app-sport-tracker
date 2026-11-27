import { useLiveQuery } from 'dexie-react-hooks';
import { summarizeDay } from '../../domain/nutrition';
import {
  getBurnedCalories,
  getNutritionGoals,
  listEntriesForDate,
  listLoggedDates,
  listRecentFoods,
} from '../../services/nutritionService';

/**
 * Food journal of one day + goals + calories burned + computed summary.
 * `undefined` while loading. This is the single source for the Journal and the Dashboard.
 */
export function useNutritionDay(date: string) {
  return useLiveQuery(async () => {
    const [entries, goals, burned] = await Promise.all([
      listEntriesForDate(date),
      getNutritionGoals(),
      getBurnedCalories(date),
    ]);
    return { entries, goals, burned, summary: summarizeDay(entries, goals, burned) };
  }, [date]);
}

/** Daily goals only (`null` until defined). `undefined` while loading. */
export function useNutritionGoals() {
  return useLiveQuery(async () => ({ goals: await getNutritionGoals() }), []);
}

/** Days with at least one food logged. */
export function useLoggedNutritionDates() {
  return useLiveQuery(async () => new Set(await listLoggedDates()), []);
}

export function useRecentFoods() {
  return useLiveQuery(() => listRecentFoods(), []);
}
