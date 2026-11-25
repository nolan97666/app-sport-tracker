import { db } from '../db/database';
import { getLastExerciseEntry } from '../domain/strength/performance';
import type { Workout, WorkoutExercise, WorkoutSet } from '../types/workout';
import { todayISO } from '../utils/date';
import { createId } from '../utils/id';

const now = () => new Date().toISOString();

/** Completed workouts, most recent first. */
export async function listCompletedWorkouts(): Promise<Workout[]> {
  const workouts = await db.workouts.where('status').equals('completed').toArray();
  return sortWorkoutsDesc(workouts);
}

export async function getInProgressWorkout(): Promise<Workout | undefined> {
  const drafts = await db.workouts.where('status').equals('in_progress').toArray();
  return sortWorkoutsDesc(drafts)[0];
}

export function getWorkout(id: string): Promise<Workout | undefined> {
  return db.workouts.get(id);
}

export function sortWorkoutsDesc(workouts: Workout[]): Workout[] {
  return [...workouts].sort(
    (a, b) => b.date.localeCompare(a.date) || b.startedAt.localeCompare(a.startedAt),
  );
}

export function createEmptySet(kind: WorkoutSet['kind'] = 'normal'): WorkoutSet {
  return { id: createId(), kind, weight: null, reps: null, rpe: null, done: false };
}

export function createWorkoutExercise(
  exerciseId: string,
  defaults: Partial<Pick<WorkoutExercise, 'repRange' | 'restSeconds'>> = {},
  setCount = 3,
): WorkoutExercise {
  return {
    id: createId(),
    exerciseId,
    notes: '',
    restSeconds: defaults.restSeconds ?? 90,
    repRange: defaults.repRange ?? null,
    sets: Array.from({ length: setCount }, () => createEmptySet()),
  };
}

/** Starts a new in-progress workout and stores it immediately. */
export async function startWorkout(name: string, exercises: WorkoutExercise[] = []): Promise<Workout> {
  const timestamp = now();
  const workout: Workout = {
    id: createId(),
    name: name.trim() || 'Séance',
    date: todayISO(),
    status: 'in_progress',
    startedAt: timestamp,
    finishedAt: null,
    durationMinutes: null,
    notes: '',
    sourceWorkoutId: null,
    exercises,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  await db.workouts.add(workout);
  return workout;
}

/**
 * Creates a new workout using a past one as template.
 * The structure is copied (exercises, set count, kinds, rep ranges, rest, notes);
 * performances are left empty — the original workout is never modified.
 */
export async function startWorkoutFromTemplate(templateId: string): Promise<Workout> {
  const template = await db.workouts.get(templateId);
  if (!template) throw new Error('Séance modèle introuvable');

  const exercises: WorkoutExercise[] = template.exercises.map((exercise) => ({
    id: createId(),
    exerciseId: exercise.exerciseId,
    notes: exercise.notes,
    restSeconds: exercise.restSeconds,
    repRange: exercise.repRange ? { ...exercise.repRange } : null,
    sets: exercise.sets.map((set) => createEmptySet(set.kind)),
  }));

  const workout = await startWorkout(template.name, exercises);
  const linked = { ...workout, sourceWorkoutId: template.id };
  await db.workouts.put(linked);
  return linked;
}

export async function saveWorkout(workout: Workout): Promise<void> {
  await db.workouts.put({ ...workout, updatedAt: now() });
}

/** Marks a workout as completed; computes its duration when not set manually. */
export async function finishWorkout(workout: Workout): Promise<Workout> {
  const finishedAt = workout.finishedAt ?? now();
  const computed = Math.max(
    1,
    Math.round((new Date(finishedAt).getTime() - new Date(workout.startedAt).getTime()) / 60_000),
  );
  const completed: Workout = {
    ...workout,
    status: 'completed',
    finishedAt,
    durationMinutes: workout.durationMinutes ?? computed,
    updatedAt: now(),
  };
  await db.workouts.put(completed);
  return completed;
}

export async function deleteWorkout(id: string): Promise<void> {
  await db.workouts.delete(id);
}

/**
 * New workout exercise pre-configured from its last use
 * (same set count and kinds, rep range, rest). Performances start empty.
 */
export async function buildExerciseFromHistory(exerciseId: string): Promise<WorkoutExercise> {
  const last = getLastExerciseEntry(await listCompletedWorkouts(), exerciseId);
  if (!last) return createWorkoutExercise(exerciseId);
  return {
    id: createId(),
    exerciseId,
    notes: '',
    restSeconds: last.restSeconds,
    repRange: last.repRange ? { ...last.repRange } : null,
    sets: last.sets.length ? last.sets.map((set) => createEmptySet(set.kind)) : [createEmptySet()],
  };
}

/** Appends an exercise to a stored workout. */
export async function addExerciseToWorkout(workoutId: string, exerciseId: string): Promise<void> {
  const workout = await db.workouts.get(workoutId);
  if (!workout) throw new Error('Séance introuvable');
  const entry = await buildExerciseFromHistory(exerciseId);
  await saveWorkout({ ...workout, exercises: [...workout.exercises, entry] });
}
