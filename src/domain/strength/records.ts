import type { Workout } from '../../types/workout';
import { getExerciseHistory, type ExerciseSession } from './performance';

export interface RecordValue {
  value: number;
  date: string;
  workoutId: string;
  /** Load used, for the reps record. */
  weight?: number;
}

export interface ExerciseRecords {
  maxWeight: RecordValue | null;
  bestReps: RecordValue | null;
  bestVolume: RecordValue | null;
  bestOneRepMax: RecordValue | null;
}

export type RecordKind = keyof ExerciseRecords;

export const RECORD_LABELS: Record<RecordKind, string> = {
  maxWeight: 'Charge maximale',
  bestReps: 'Répétitions max.',
  bestVolume: 'Volume sur une séance',
  bestOneRepMax: '1RM estimé',
};

function best(
  sessions: ExerciseSession[],
  pick: (s: ExerciseSession) => number,
  extra?: (s: ExerciseSession) => Partial<RecordValue>,
): RecordValue | null {
  let record: RecordValue | null = null;
  for (const session of sessions) {
    const value = pick(session);
    // Strictly greater: the first time a value is reached is the record date
    if (value > 0 && (!record || value > record.value)) {
      record = { value, date: session.date, workoutId: session.workoutId, ...extra?.(session) };
    }
  }
  return record;
}

export function computeRecords(sessions: ExerciseSession[]): ExerciseRecords {
  return {
    maxWeight: best(sessions, (s) => s.maxWeight),
    bestReps: best(
      sessions,
      (s) => s.bestReps,
      (s) => ({
        weight: Math.max(0, ...s.workingSets.filter((set) => set.reps === s.bestReps).map((set) => set.weight ?? 0)),
      }),
    ),
    bestVolume: best(sessions, (s) => s.volume),
    bestOneRepMax: best(sessions, (s) => s.bestOneRepMax),
  };
}

/**
 * Records set by a workout: for each exercise, the record kinds whose value
 * beats every earlier session (a first session never counts as a record).
 */
export function getWorkoutRecords(workouts: Workout[], workout: Workout): Map<string, RecordKind[]> {
  const result = new Map<string, RecordKind[]>();
  const exerciseIds = [...new Set(workout.exercises.map((e) => e.exerciseId))];

  for (const exerciseId of exerciseIds) {
    const history = getExerciseHistory(workouts, exerciseId);
    const index = history.findIndex((s) => s.workoutId === workout.id);
    if (index <= 0) continue;

    const current = history[index]!;
    const earlier = computeRecords(history.slice(0, index));
    const kinds: RecordKind[] = [];
    if (current.maxWeight > (earlier.maxWeight?.value ?? 0)) kinds.push('maxWeight');
    if (current.bestReps > (earlier.bestReps?.value ?? 0)) kinds.push('bestReps');
    if (current.volume > (earlier.bestVolume?.value ?? 0)) kinds.push('bestVolume');
    if (current.bestOneRepMax > (earlier.bestOneRepMax?.value ?? 0)) kinds.push('bestOneRepMax');
    if (kinds.length) result.set(exerciseId, kinds);
  }
  return result;
}
