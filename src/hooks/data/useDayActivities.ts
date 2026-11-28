import { useMemo } from 'react';
import { boxingActivities, cardioActivities, freeActivities, groupByDate, strengthActivities } from '../../domain/activities/sources';
import { useBoxingSessions } from './useBoxingData';
import { useCardioActivities } from './useCardioData';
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
  const cardio = useCardioActivities();
  const boxing = useBoxingSessions();

  const byDate = useMemo(
    () =>
      groupByDate([
        ...strengthActivities(workouts ?? [], getExercise),
        ...freeActivities(activities ?? []),
        ...cardioActivities(cardio ?? []),
        ...boxingActivities(boxing ?? []),
      ]),
    [workouts, activities, cardio, boxing, getExercise],
  );

  return {
    byDate,
    isLoading: workouts === undefined || activities === undefined || cardio === undefined || boxing === undefined,
  };
}
