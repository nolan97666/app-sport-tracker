import { db } from '../db/database';
import type { Exercise } from '../types/exercise';
import { createId } from '../utils/id';

export type CustomExerciseInput = Omit<Exercise, 'id' | 'isCustom' | 'createdAt'>;

export function listCustomExercises(): Promise<Exercise[]> {
  return db.customExercises.toArray();
}

export async function createCustomExercise(input: CustomExerciseInput): Promise<Exercise> {
  const exercise: Exercise = {
    ...input,
    id: `custom-${createId()}`,
    isCustom: true,
    createdAt: new Date().toISOString(),
  };
  await db.customExercises.add(exercise);
  return exercise;
}

export async function updateCustomExercise(id: string, input: CustomExerciseInput): Promise<void> {
  await db.customExercises.update(id, input);
}

/** Number of workouts (any status) that use this exercise. */
export async function countWorkoutsUsingExercise(exerciseId: string): Promise<number> {
  const workouts = await db.workouts.toArray();
  return workouts.filter((w) => w.exercises.some((e) => e.exerciseId === exerciseId)).length;
}

/** Deletes a custom exercise. Refuses when workouts still reference it. */
export async function deleteCustomExercise(id: string): Promise<void> {
  const usage = await countWorkoutsUsingExercise(id);
  if (usage > 0) {
    throw new Error(`Cet exercice est utilisé dans ${usage} séance(s) : il ne peut pas être supprimé.`);
  }
  await db.customExercises.delete(id);
}
