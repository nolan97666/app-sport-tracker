import { useLiveQuery } from 'dexie-react-hooks';
import { listFreeActivities } from '../../services/activityService';
import { getDailyTotals, getNutritionGoals } from '../../services/nutritionService';

/** Free activities, most recent first. */
export function useFreeActivities() {
  return useLiveQuery(listFreeActivities, []);
}

/** Nutrition totals of a day and the daily goals (null when not defined). */
export function useDailyNutrition(date: string) {
  return useLiveQuery(async () => {
    const [{ totals, entryCount }, goals] = await Promise.all([getDailyTotals(date), getNutritionGoals()]);
    return { totals, entryCount, goals };
  }, [date]);
}
