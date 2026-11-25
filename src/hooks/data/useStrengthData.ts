import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useMemo } from 'react';
import { BUILT_IN_EXERCISES } from '../../data/exercises';
import { listCustomExercises } from '../../services/exerciseService';
import {
  getInProgressWorkout,
  getWorkout,
  listCompletedWorkouts,
} from '../../services/workoutService';
import type { Exercise } from '../../types/exercise';

/** Completed workouts, most recent first. `undefined` while loading. */
export function useCompletedWorkouts() {
  return useLiveQuery(listCompletedWorkouts, []);
}

/** The workout currently being logged, `null` if none. `undefined` while loading. */
export function useInProgressWorkout() {
  return useLiveQuery(async () => (await getInProgressWorkout()) ?? null, []);
}

/** A workout by id: `null` if not found, `undefined` while loading. */
export function useWorkout(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await getWorkout(id)) ?? null) : null), [id]);
}

const UNKNOWN_EXERCISE: Omit<Exercise, 'id'> = {
  name: 'Exercice supprimé',
  primaryMuscle: 'abs',
  secondaryMuscles: [],
  equipment: 'other',
  type: 'isolation',
  description: '',
  instructions: [],
  isCustom: true,
};

/** Built-in library + the user's custom exercises. */
export function useExerciseCatalog() {
  const custom = useLiveQuery(listCustomExercises, []);

  const exercises = useMemo(
    () =>
      [...BUILT_IN_EXERCISES, ...(custom ?? [])].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [custom],
  );
  const byId = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  /** Always returns an exercise, with a placeholder for deleted ones. */
  const getExercise = useCallback(
    (id: string): Exercise => byId.get(id) ?? { ...UNKNOWN_EXERCISE, id },
    [byId],
  );
  const findExercise = useCallback((id: string) => byId.get(id), [byId]);

  return { exercises, getExercise, findExercise, isLoading: custom === undefined };
}
