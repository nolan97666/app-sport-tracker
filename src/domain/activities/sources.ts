import { Dumbbell } from 'lucide-react';
import { getActivityType, INTENSITY_LABELS } from '../../data/activityTypes';
import type { DayActivity, FreeActivity } from '../../types/activity';
import type { Exercise } from '../../types/exercise';
import type { Workout } from '../../types/workout';
import { formatCompact, formatNumber, pluralize } from '../../utils/format';
import { summarizeWorkout } from '../strength/stats';

export type DatedActivity = DayActivity & { date: string };

/**
 * Each module turns its own records into normalized activities.
 * To plug a new module (boxing, cardio…): write a function of this shape
 * and call it in `useDayActivities`.
 */

export function strengthActivities(
  workouts: Workout[],
  getExercise: (id: string) => Exercise,
): DatedActivity[] {
  return workouts
    .filter((w) => w.status === 'completed')
    .map((workout) => {
      const summary = summarizeWorkout(workout);
      const names = workout.exercises.slice(0, 3).map((e) => getExercise(e.exerciseId).name);
      const more = workout.exercises.length - names.length;
      return {
        id: `strength-${workout.id}`,
        date: workout.date,
        sectionId: 'strength',
        title: workout.name,
        kindLabel: 'Musculation',
        icon: Dumbbell,
        durationMinutes: workout.durationMinutes,
        highlights: [
          `${pluralize(summary.exercises, 'exercice')} · ${pluralize(summary.sets, 'série')}`,
          ...(summary.volume > 0 ? [`${formatCompact(summary.volume)} kg soulevés`] : []),
          names.join(', ') + (more > 0 ? ` +${more}` : ''),
        ],
        href: `/musculation/seances/${workout.id}`,
      };
    });
}

export function freeActivities(activities: FreeActivity[]): DatedActivity[] {
  return activities.map((activity) => {
    const type = getActivityType(activity.typeId);
    const highlights: string[] = [];
    if (activity.distanceKm) highlights.push(`${formatNumber(activity.distanceKm, 2)} km`);
    if (activity.intensity) highlights.push(`Intensité : ${INTENSITY_LABELS[activity.intensity].toLowerCase()}`);
    if (activity.notes) highlights.push(activity.notes);
    return {
      id: `free-${activity.id}`,
      date: activity.date,
      sectionId: 'free',
      title: activity.customName || type.label,
      kindLabel: activity.customName ? `Activité libre · ${type.label}` : 'Activité libre',
      icon: type.icon,
      durationMinutes: activity.durationMinutes,
      highlights,
      href: `/activite-libre?activite=${activity.id}`,
    };
  });
}

/** Groups activities by ISO day. */
export function groupByDate(activities: DatedActivity[]): Map<string, DatedActivity[]> {
  const map = new Map<string, DatedActivity[]>();
  for (const activity of activities) {
    const list = map.get(activity.date) ?? [];
    list.push(activity);
    map.set(activity.date, list);
  }
  return map;
}
