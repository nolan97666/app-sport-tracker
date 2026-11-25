import type { Exercise } from '../../types/exercise';
import { ARM_EXERCISES } from './arms';
import { CORE_EXERCISES } from './core';
import { LOWER_BODY_EXERCISES } from './lowerBody';
import { UPPER_BODY_EXERCISES } from './upperBody';

/**
 * Built-in exercise library.
 * To add an exercise: append it to the file of its body region with a new, stable `id`
 * (ids are stored in workouts — never rename an existing one).
 */
export const BUILT_IN_EXERCISES: readonly Exercise[] = [
  ...UPPER_BODY_EXERCISES,
  ...ARM_EXERCISES,
  ...LOWER_BODY_EXERCISES,
  ...CORE_EXERCISES,
].map((exercise) => ({ ...exercise, isCustom: false }));
