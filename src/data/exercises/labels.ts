import type { Equipment, ExerciseCategory, ExerciseType, MuscleGroup } from '../../types/exercise';

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Pectoraux',
  back: 'Dos',
  shoulders: 'Épaules',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Avant-bras',
  quadriceps: 'Quadriceps',
  hamstrings: 'Ischio-jambiers',
  glutes: 'Fessiers',
  calves: 'Mollets',
  abs: 'Abdominaux',
  traps: 'Trapèzes',
  lowerBack: 'Lombaires',
  adductors: 'Adducteurs',
};

export const MUSCLE_GROUPS = Object.keys(MUSCLE_LABELS) as MuscleGroup[];

/** Library categories, in display order. */
export const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  chest: 'Pectoraux',
  back: 'Dos',
  shoulders: 'Épaules',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Avant-bras',
  quadriceps: 'Quadriceps',
  hamstrings: 'Ischio-jambiers',
  glutes: 'Fessiers',
  calves: 'Mollets',
  abs: 'Abdominaux',
  other: 'Autres groupes',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as ExerciseCategory[];

/** Category an exercise belongs to, from its primary muscle. */
export function categoryOf(muscle: MuscleGroup): ExerciseCategory {
  return muscle === 'traps' || muscle === 'lowerBack' || muscle === 'adductors' ? 'other' : muscle;
}

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barbell: 'Barre',
  dumbbell: 'Haltères',
  machine: 'Machine',
  cable: 'Poulie',
  smith: 'Smith machine',
  ezBar: 'Barre EZ',
  kettlebell: 'Kettlebell',
  band: 'Élastique',
  bodyweight: 'Poids du corps',
  other: 'Autre',
};

export const EQUIPMENTS = Object.keys(EQUIPMENT_LABELS) as Equipment[];

export const TYPE_LABELS: Record<ExerciseType, string> = {
  compound: 'Polyarticulaire',
  isolation: 'Isolation',
};

/** Suggested load increment (kg) for double progression, by equipment. */
export const LOAD_INCREMENT: Record<Equipment, number> = {
  barbell: 2.5,
  smith: 2.5,
  ezBar: 2.5,
  machine: 2.5,
  cable: 2.5,
  dumbbell: 2,
  kettlebell: 4,
  band: 0,
  bodyweight: 0,
  other: 2.5,
};
