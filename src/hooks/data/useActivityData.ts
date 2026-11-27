import { useLiveQuery } from 'dexie-react-hooks';
import { listFreeActivities } from '../../services/activityService';
import { summarizeDay } from '../../domain/nutrition';
import { getBurnedCalories, listEntriesForDate, getNutritionGoals } from '../../services/nutritionService';

/** Free activities, most recent first. */
export function useFreeActivities() {
  return useLiveQuery(listFreeActivities, []);
}

/**
 * Nutrition of a day for the Dashboard: totals, goals, calories burned and the
 * shared `summary` (same computation as the Nutrition journal).
 */
export function useDailyNutrition(date: string) {
  return useLiveQuery(async () => {
    const [entries, goals, burned] = await Promise.all([
      listEntriesForDate(date),
      getNutritionGoals(),
      getBurnedCalories(date),
    ]);
    const summary = summarizeDay(entries, goals, burned);
    return { totals: summary.totals, entryCount: entries.length, goals, burned, summary };
  }, [date]);
}
