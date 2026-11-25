/** Individual muscle groups (used for body map and statistics). */
export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'
  | 'traps'
  | 'lowerBack'
  | 'adductors';

/** Library categories (muscles without their own category go to "other"). */
export type ExerciseCategory =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs'
  | 'other';

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'smith'
  | 'ezBar'
  | 'kettlebell'
  | 'band'
  | 'bodyweight'
  | 'other';

/** Polyarticular (compound) vs single-joint (isolation) movement. */
export type ExerciseType = 'compound' | 'isolation';

export interface Exercise {
  id: string;
  name: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment;
  type: ExerciseType;
  description: string;
  instructions: string[];
  /** true for exercises created by the user (stored in the database). */
  isCustom: boolean;
  createdAt?: string;
}
