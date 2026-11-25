export type SetKind = 'warmup' | 'normal';

export interface WorkoutSet {
  id: string;
  kind: SetKind;
  weight: number | null;
  reps: number | null;
  /** Rate of perceived exertion (6–10), optional. */
  rpe: number | null;
  done: boolean;
}

/** Target repetition range used by the double progression logic. */
export interface RepRange {
  min: number;
  max: number;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  notes: string;
  /** Rest between sets, in seconds. */
  restSeconds: number | null;
  repRange: RepRange | null;
  sets: WorkoutSet[];
}

export type WorkoutStatus = 'in_progress' | 'completed';

export interface Workout {
  id: string;
  name: string;
  /** Local calendar day, "YYYY-MM-DD". */
  date: string;
  status: WorkoutStatus;
  startedAt: string;
  finishedAt: string | null;
  durationMinutes: number | null;
  notes: string;
  /** Workout this one was created from, when reused as a template. */
  sourceWorkoutId: string | null;
  exercises: WorkoutExercise[];
  createdAt: string;
  updatedAt: string;
}
