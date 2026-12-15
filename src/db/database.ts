import Dexie, { type EntityTable } from 'dexie';
import type { BoxingSession } from '../types/boxing';
import type { CardioActivity } from '../types/cardio';
import type { Exercise } from '../types/exercise';
import type { CustomFood } from '../types/food';
import type { FreeActivity } from '../types/activity';
import type { MeasurementEntry, ProgressPhoto } from '../types/measurement';
import type { DailyBurn, NutritionEntry, NutritionGoals } from '../types/nutrition';
import type { Workout } from '../types/workout';
import { SYNCED_TABLES, trackChanges, type OutboxEntry, type SyncMeta } from './changeTracking';

/**
 * Local persistent database (IndexedDB, in this browser on this device).
 * The app reads and writes here only, through the `services/` layer. `src/sync/` copies the
 * changes to and from Supabase when the user is signed in.
 *
 * Schema changes: add a new `this.version(n + 1).stores(...)` — never edit a past version.
 * A new table must also be added to SYNCED_TABLES, sync/tables.ts and supabase/migrations/.
 */
export class PulseDatabase extends Dexie {
  workouts!: EntityTable<Workout, 'id'>;
  customExercises!: EntityTable<Exercise, 'id'>;
  freeActivities!: EntityTable<FreeActivity, 'id'>;
  measurements!: EntityTable<MeasurementEntry, 'id'>;
  photos!: EntityTable<ProgressPhoto, 'id'>;
  nutritionEntries!: EntityTable<NutritionEntry, 'id'>;
  nutritionGoals!: EntityTable<NutritionGoals, 'id'>;
  nutritionBurn!: EntityTable<DailyBurn, 'date'>;
  customFoods!: EntityTable<CustomFood, 'id'>;
  cardioActivities!: EntityTable<CardioActivity, 'id'>;
  boxingSessions!: EntityTable<BoxingSession, 'id'>;
  /** Records changed on this device and not sent yet. */
  outbox!: EntityTable<OutboxEntry, 'id'>;
  syncMeta!: EntityTable<SyncMeta, 'key'>;

  constructor(name = 'pulse') {
    super(name);
    this.use(trackChanges);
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
    // v3: personal food catalog + Cardio module
    this.version(3).stores({
      customFoods: 'id, name',
      cardioActivities: 'id, date, sportId',
    });
    // v4: Boxing module
    this.version(4).stores({
      boxingSessions: 'id, date, type',
    });
    // v5: synchronisation. Everything recorded before is marked as "to send".
    this.version(5)
      .stores({
        outbox: 'id, table',
        syncMeta: 'key',
      })
      .upgrade(async (tx) => {
        const now = new Date().toISOString();
        for (const table of SYNCED_TABLES) {
          const entries: OutboxEntry[] = [];
          await tx.table(table).each((record, { primaryKey }) => {
            const key = String(primaryKey);
            entries.push({ id: `${table}:${key}`, table, key, changedAt: record.updatedAt ?? record.createdAt ?? now });
          });
          await tx.table('outbox').bulkPut(entries);
        }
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
