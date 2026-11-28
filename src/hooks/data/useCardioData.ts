import { useLiveQuery } from 'dexie-react-hooks';
import { dayTotals } from '../../domain/cardio/stats';
import { getCardioActivity, listCardioActivities, listCardioActivitiesOn } from '../../services/cardioService';

/** All cardio activities, most recent first. `undefined` while loading. */
export function useCardioActivities() {
  return useLiveQuery(listCardioActivities, []);
}

/** One activity: `null` if not found, `undefined` while loading. */
export function useCardioActivity(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await getCardioActivity(id)) ?? null) : null), [id]);
}

/**
 * Activities of a day and their totals (count, duration, distance, calories).
 * Used by the Dashboard; the Nutrition journal reads the same totals through nutritionService.
 */
export function useCardioDay(date: string) {
  return useLiveQuery(async () => {
    const activities = await listCardioActivitiesOn(date);
    return { activities, totals: dayTotals(activities, date) };
  }, [date]);
}
