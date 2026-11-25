import { useMemo } from 'react';
import { freeActivities, groupByDate, strengthActivities } from '../../domain/activities/sources';
import { useFreeActivities } from './useActivityData';
import { useCompletedWorkouts, useExerciseCatalog } from './useStrengthData';

/**
 * Activities of every module, grouped by ISO day.
 * New modules plug in here by adding their source.
 */
export function useDayActivities() {
  const workouts = useCompletedWorkouts();
  const activities = useFreeActivities();
  const { getExercise } = useExerciseCatalog();

  const byDate = useMemo(
    () =>
      groupByDate([
        ...strengthActivities(workouts ?? [], getExercise),
        ...freeActivities(activities ?? []),
      ]),
    [workouts, activities, getExercise],
  );

  return { byDate, isLoading: workouts === undefined || activities === undefined };
}
