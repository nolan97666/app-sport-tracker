import type { Workout, WorkoutExercise, WorkoutSet } from '../../types/workout';

/**
 * A "working set" is a completed, non-warm-up set with repetitions.
 * Only working sets count in statistics, volume and records.
 */
export function isWorkingSet(set: WorkoutSet): boolean {
  return set.kind === 'normal' && set.done && (set.reps ?? 0) > 0;
}

export function setVolume(set: WorkoutSet): number {
  return (set.weight ?? 0) * (set.reps ?? 0);
}

/** Estimated one-rep max (Epley). Only meaningful with a load and ≤ 12 reps. */
export function estimateOneRepMax(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return weight;
  return weight * (1 + Math.min(reps, 12) / 30);
}

/** Performance of one exercise in one workout. */
export interface ExerciseSession {
  workoutId: string;
  workoutName: string;
  date: string;
  startedAt: string;
  sets: WorkoutSet[];
  workingSets: WorkoutSet[];
  maxWeight: number;
  /** Most reps in a single working set. */
  bestReps: number;
  totalReps: number;
  volume: number;
  bestOneRepMax: number;
}

export function summarizeSets(sets: WorkoutSet[]): Omit<ExerciseSession, 'workoutId' | 'workoutName' | 'date' | 'startedAt'> {
  const workingSets = sets.filter(isWorkingSet);
  return {
    sets,
    workingSets,
    maxWeight: Math.max(0, ...workingSets.map((s) => s.weight ?? 0)),
    bestReps: Math.max(0, ...workingSets.map((s) => s.reps ?? 0)),
    totalReps: workingSets.reduce((sum, s) => sum + (s.reps ?? 0), 0),
    volume: workingSets.reduce((sum, s) => sum + setVolume(s), 0),
    bestOneRepMax: Math.max(0, ...workingSets.map((s) => estimateOneRepMax(s.weight ?? 0, s.reps ?? 0))),
  };
}

const chronological = (a: { date: string; startedAt: string }, b: { date: string; startedAt: string }) =>
  a.date.localeCompare(b.date) || a.startedAt.localeCompare(b.startedAt);

/** True when workout `a` happened before workout `b`. */
export function isBefore(a: Pick<Workout, 'date' | 'startedAt'>, b: Pick<Workout, 'date' | 'startedAt'>): boolean {
  return chronological(a, b) < 0;
}

/**
 * Every session of an exercise in completed workouts, oldest first.
 * Sessions without any working set are skipped.
 */
export function getExerciseHistory(workouts: Workout[], exerciseId: string): ExerciseSession[] {
  const sessions: ExerciseSession[] = [];
  for (const workout of workouts) {
    if (workout.status !== 'completed') continue;
    const sets = workout.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets);
    const summary = summarizeSets(sets);
    if (summary.workingSets.length === 0) continue;
    sessions.push({
      workoutId: workout.id,
      workoutName: workout.name,
      date: workout.date,
      startedAt: workout.startedAt,
      ...summary,
    });
  }
  return sessions.sort(chronological);
}

/**
 * Last session of an exercise before the given workout (the "Précédent" column).
 */
export function getPreviousSession(
  workouts: Workout[],
  exerciseId: string,
  current: Pick<Workout, 'id' | 'date' | 'startedAt'>,
): ExerciseSession | null {
  const history = getExerciseHistory(
    workouts.filter((w) => w.id !== current.id && isBefore(w, current)),
    exerciseId,
  );
  return history[history.length - 1] ?? null;
}

/**
 * Matches each set of the current exercise with the set at the same position
 * (counted separately for warm-up and working sets) in the previous session.
 */
export function matchPreviousSets(currentSets: WorkoutSet[], previous: ExerciseSession | null): (WorkoutSet | null)[] {
  if (!previous) return currentSets.map(() => null);
  const pool = {
    warmup: previous.sets.filter((s) => s.kind === 'warmup' && s.done),
    normal: previous.sets.filter((s) => s.kind === 'normal' && s.done),
  };
  const counters = { warmup: 0, normal: 0 };
  return currentSets.map((set) => pool[set.kind][counters[set.kind]++] ?? null);
}

/**
 * Last completed occurrence of an exercise (any workout), used to pre-configure
 * it when added again: same number/kinds of sets, rep range and rest time.
 */
export function getLastExerciseEntry(workouts: Workout[], exerciseId: string): WorkoutExercise | null {
  const sorted = workouts
    .filter((w) => w.status === 'completed')
    .sort((a, b) => -chronological(a, b));
  for (const workout of sorted) {
    const entry = workout.exercises.find((e) => e.exerciseId === exerciseId);
    if (entry) return entry;
  }
  return null;
}
