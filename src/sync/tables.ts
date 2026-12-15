import type { SyncedTable } from '../db/changeTracking';

/** How a local table maps to its Supabase table. Columns are the fields in snake_case. */
export interface TableSpec {
  local: SyncedTable;
  remote: string;
  /** Local primary key, sent as `id`. */
  key: 'id' | 'date';
  fields: readonly string[];
  /** Fields that are absent, rather than null, when empty. */
  optional?: readonly string[];
  /** Fields with a fixed value, not sent. */
  constants?: Record<string, unknown>;
  /** The record has its own `updatedAt`. */
  hasUpdatedAt: boolean;
}

export const TABLES: readonly TableSpec[] = [
  {
    local: 'customExercises',
    remote: 'custom_exercises',
    key: 'id',
    fields: ['name', 'primaryMuscle', 'secondaryMuscles', 'equipment', 'type', 'description', 'instructions', 'createdAt'],
    constants: { isCustom: true },
    hasUpdatedAt: false,
  },
  {
    local: 'workouts',
    remote: 'workouts',
    key: 'id',
    fields: [
      'name', 'date', 'status', 'startedAt', 'finishedAt', 'durationMinutes',
      'notes', 'sourceWorkoutId', 'exercises', 'createdAt',
    ],
    hasUpdatedAt: true,
  },
  {
    local: 'boxingSessions',
    remote: 'boxing_sessions',
    key: 'id',
    fields: ['date', 'type', 'durationMinutes', 'intensity', 'comment', 'createdAt'],
    hasUpdatedAt: true,
  },
  {
    local: 'cardioActivities',
    remote: 'cardio_activities',
    key: 'id',
    fields: [
      'sportId', 'name', 'date', 'startTime', 'durationSeconds', 'distanceKm', 'calories', 'caloriesMode',
      'notes', 'source', 'track', 'createdAt',
    ],
    hasUpdatedAt: true,
  },
  {
    local: 'freeActivities',
    remote: 'free_activities',
    key: 'id',
    fields: ['typeId', 'customName', 'date', 'durationMinutes', 'distanceKm', 'intensity', 'notes', 'createdAt'],
    hasUpdatedAt: true,
  },
  {
    local: 'measurements',
    remote: 'body_measurements',
    key: 'id',
    fields: ['date', 'weightKg', 'bodyFatPercent', 'measurements', 'createdAt'],
    hasUpdatedAt: true,
  },
  {
    local: 'nutritionGoals',
    remote: 'nutrition_goals',
    key: 'id',
    fields: ['calories', 'protein', 'carbs', 'fat'],
    hasUpdatedAt: true,
  },
  {
    local: 'nutritionBurn',
    remote: 'nutrition_burn',
    key: 'date',
    fields: ['date', 'burnedCalories'],
    hasUpdatedAt: false,
  },
  {
    local: 'customFoods',
    remote: 'custom_foods',
    key: 'id',
    fields: ['name', 'brand', 'description', 'per100g', 'portion', 'referenceGrams', 'referenceValues', 'createdAt'],
    optional: ['brand'],
    constants: { category: 'custom', isCustom: true },
    hasUpdatedAt: true,
  },
  {
    local: 'nutritionEntries',
    remote: 'nutrition_entries',
    key: 'id',
    fields: [
      'date', 'meal', 'label', 'grams', 'per100g', 'calories', 'protein', 'carbs', 'fat',
      'quantity', 'unit', 'unitGrams', 'brand', 'foodId', 'source', 'createdAt',
    ],
    optional: ['quantity', 'unit', 'unitGrams', 'brand', 'foodId', 'source'],
    hasUpdatedAt: true,
  },
  // Last: the slowest. The file itself is handled by the engine.
  {
    local: 'photos',
    remote: 'progress_photos',
    key: 'id',
    fields: ['entryId', 'date', 'createdAt'],
    hasUpdatedAt: false,
  },
];

export type LocalRecord = Record<string, unknown>;

export interface RemoteRow extends Record<string, unknown> {
  id: string;
  updated_at: string;
  deleted_at: string | null;
  rev: number;
}

/** Sorting relies on one date format: Postgres writes "+00:00" where the app writes "Z". */
const TIMESTAMPS = new Set(['createdAt', 'startedAt', 'finishedAt']);

const column = (field: string) => field.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

/** Row to send. Without record: a deletion, emptied of its content. */
export function toRow(spec: TableSpec, userId: string, key: string, changedAt: string, record: LocalRecord | undefined) {
  const row: Record<string, unknown> = {
    user_id: userId,
    id: key,
    updated_at: changedAt,
    deleted_at: record ? null : changedAt,
  };
  for (const field of spec.fields) row[column(field)] = record?.[field] ?? null;
  return row;
}

export function toRecord(spec: TableSpec, row: RemoteRow): LocalRecord {
  const record: LocalRecord = { ...spec.constants, [spec.key]: row.id };
  for (const field of spec.fields) {
    const value = row[column(field)] ?? null;
    if (value === null && spec.optional?.includes(field)) continue;
    record[field] = value !== null && TIMESTAMPS.has(field) ? new Date(value as string).toISOString() : value;
  }
  if (spec.hasUpdatedAt) record.updatedAt = new Date(row.updated_at).toISOString();
  return record;
}
