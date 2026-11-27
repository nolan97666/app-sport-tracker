import Dexie, { type EntityTable } from 'dexie';
import type { Exercise } from '../types/exercise';
import type { FreeActivity } from '../types/activity';
import type { MeasurementEntry, ProgressPhoto } from '../types/measurement';
import type { DailyBurn, NutritionEntry, NutritionGoals } from '../types/nutrition';
import type { Workout } from '../types/workout';

/**
 * Local persistent database (IndexedDB, in this browser on this device).
 * Only the `services/` layer talks to it, so it can be swapped for Supabase later.
 *
 * Schema changes: add a new `this.version(n + 1).stores(...)` — never edit a past version.
 */
class PulseDatabase extends Dexie {
  workouts!: EntityTable<Workout, 'id'>;
  customExercises!: EntityTable<Exercise, 'id'>;
  freeActivities!: EntityTable<FreeActivity, 'id'>;
  measurements!: EntityTable<MeasurementEntry, 'id'>;
  photos!: EntityTable<ProgressPhoto, 'id'>;
  nutritionEntries!: EntityTable<NutritionEntry, 'id'>;
  nutritionGoals!: EntityTable<NutritionGoals, 'id'>;
  nutritionBurn!: EntityTable<DailyBurn, 'date'>;

  constructor() {
    super('pulse');
    this.version(1).stores({
      workouts: 'id, date, status, updatedAt',
      customExercises: 'id, name',
      freeActivities: 'id, date, typeId',
      measurements: 'id, date',
      photos: 'id, entryId, date',
      nutritionEntries: 'id, date',
      nutritionGoals: 'id',
    });
    // v2: calories burned per day (Nutrition journal)
    this.version(2).stores({
      nutritionBurn: 'date',
    });
  }
}

export const db = new PulseDatabase();

/**
 * Asks the browser not to evict our data under storage pressure.
 * Returns whether persistence is granted.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}
