import { useLiveQuery } from 'dexie-react-hooks';
import {
  getNutritionGoals,
  listEntriesForDate,
  listLoggedDates,
  listRecentFoods,
} from '../../services/nutritionService';

/** Food journal of one day + daily goals. `undefined` while loading. */
export function useNutritionDay(date: string) {
  return useLiveQuery(async () => {
    const [entries, goals] = await Promise.all([listEntriesForDate(date), getNutritionGoals()]);
    return { entries, goals };
  }, [date]);
}

/** Days with at least one food logged. */
export function useLoggedNutritionDates() {
  return useLiveQuery(async () => new Set(await listLoggedDates()), []);
}

export function useRecentFoods() {
  return useLiveQuery(() => listRecentFoods(), []);
}
