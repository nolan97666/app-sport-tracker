import type { DBCore, DBCoreMutateRequest, DBCoreTable, Middleware } from 'dexie';

/** Local tables copied to Supabase (their columns are described in sync/tables.ts). */
export const SYNCED_TABLES = [
  'workouts',
  'customExercises',
  'freeActivities',
  'measurements',
  'photos',
  'nutritionEntries',
  'nutritionGoals',
  'nutritionBurn',
  'customFoods',
  'cardioActivities',
  'boxingSessions',
] as const;
export type SyncedTable = (typeof SYNCED_TABLES)[number];

/** A record to send. If it no longer exists in its table, its deletion is sent. */
export interface OutboxEntry {
  /** `${table}:${key}`: several changes of a record are sent once. */
  id: string;
  table: SyncedTable;
  key: string;
  changedAt: string;
}

/** Sync bookkeeping: account that owns the data, last revision read per table. */
export interface SyncMeta {
  key: string;
  value: string | number;
}

const synced = new Set<string>(SYNCED_TABLES);

function changedKeys(table: DBCoreTable, req: DBCoreMutateRequest): PromiseLike<unknown[]> | unknown[] {
  const { primaryKey } = table.schema;
  if (req.type === 'delete') return req.keys;
  if (req.type === 'deleteRange') {
    return table
      .query({ trans: req.trans, values: false, query: { index: primaryKey, range: req.range } })
      .then(({ result }) => result);
  }
  return req.values.map((value) => primaryKey.extractKey!(value));
}

/**
 * Writes every change of a synced table to the outbox, in the same transaction:
 * a change can neither be saved without being sent later, nor the reverse.
 * Services have nothing to do.
 */
export const trackChanges: Middleware<DBCore> = {
  stack: 'dbcore',
  name: 'trackChanges',
  level: 1,
  create: (down) => ({
    transaction(stores, mode, options) {
      const tracked = mode === 'readwrite' && !stores.includes('outbox') && stores.some((name) => synced.has(name));
      return down.transaction(tracked ? [...stores, 'outbox'] : stores, mode, options);
    },
    table(name) {
      const table = down.table(name);
      if (!synced.has(name)) return table;
      return {
        ...table,
        // `.then` chains, not async/await: the transaction must stay active
        mutate: (req) => {
          const write = (keys: unknown[]) =>
            table.mutate(req).then((response) => {
              if (keys.length === 0) return response;
              const changedAt = new Date().toISOString();
              const values = keys.map(
                (key): OutboxEntry => ({ id: `${name}:${key}`, table: name as SyncedTable, key: String(key), changedAt }),
              );
              return down
                .table('outbox')
                .mutate({ type: 'put', trans: req.trans, values })
                .then(() => response);
            });
          const keys = changedKeys(table, req);
          return Array.isArray(keys) ? write(keys) : (keys.then(write) as ReturnType<typeof table.mutate>);
        },
      };
    },
  }),
};
