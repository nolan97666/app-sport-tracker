import type { SupabaseClient } from '@supabase/supabase-js';
import type { Table } from 'dexie';
import { SYNCED_TABLES, type OutboxEntry } from '../db/changeTracking';
import type { PulseDatabase } from '../db/database';
import { TABLES, toRecord, toRow, type LocalRecord, type RemoteRow, type TableSpec } from './tables';

/**
 * Copies changes between the local database and Supabase.
 * Rule for a record changed on both sides: the most recent change wins.
 */

const PULL_PAGE = 500;
const PUSH_BATCH = 100;
const BUCKET = 'progress-photos';

export interface SyncContext {
  db: PulseDatabase;
  client: SupabaseClient;
  userId: string;
}

const localTable = (db: PulseDatabase, spec: TableSpec) => db.table(spec.local) as Table<LocalRecord, string>;
const cursorKey = (spec: TableSpec) => `cursor:${spec.remote}`;
const photoPath = (userId: string, photoId: string) => `${userId}/${photoId}`;

/* ---------- Supabase → device ---------- */

export async function pull(ctx: SyncContext): Promise<void> {
  for (const spec of TABLES) {
    for (;;) {
      const cursor = (await ctx.db.syncMeta.get(cursorKey(spec)))?.value ?? 0;
      const { data, error } = await ctx.client
        .from(spec.remote)
        .select('*')
        .eq('user_id', ctx.userId)
        .gt('rev', cursor)
        .order('rev')
        .limit(PULL_PAGE);
      if (error) throw error;
      const rows = data as RemoteRow[];
      if (rows.length > 0) await applyRows(ctx, spec, rows, rows[rows.length - 1]!.rev);
      if (rows.length < PULL_PAGE) break;
    }
  }
}

/** Writes rows to the device, except where a more recent local change is waiting to be sent. */
async function applyRows(ctx: SyncContext, spec: TableSpec, rows: RemoteRow[], cursor?: number): Promise<void> {
  const { db } = ctx;
  const table = localTable(db, spec);
  const outboxIds = rows.map((row) => `${spec.local}:${row.id}`);
  // Downloaded first: a transaction cannot wait for the network
  const files = spec.local === 'photos' ? await downloadPhotos(ctx, rows) : null;

  await db.transaction('rw', [table, db.outbox, db.syncMeta], async () => {
    const pending = await db.outbox.bulkGet(outboxIds);
    const applied = rows.filter((row, i) => {
      const local = pending[i];
      return !local || Date.parse(row.updated_at) > Date.parse(local.changedAt);
    });
    const records = applied
      .filter((row) => !row.deleted_at && (!files || files.has(row.id)))
      .map((row) => (files ? { ...toRecord(spec, row), blob: files.get(row.id) } : toRecord(spec, row)));

    await table.bulkPut(records);
    await table.bulkDelete(applied.filter((row) => row.deleted_at).map((row) => row.id));
    // These writes come from the server: they must not be sent back
    await db.outbox.bulkDelete(applied.map((row) => `${spec.local}:${row.id}`));
    if (cursor !== undefined) await db.syncMeta.put({ key: cursorKey(spec), value: cursor });
  });
}

async function downloadPhotos({ db, client, userId }: SyncContext, rows: RemoteRow[]): Promise<Map<string, Blob>> {
  const files = new Map<string, Blob>();
  for (const row of rows) {
    if (row.deleted_at) continue;
    const local = await db.photos.get(row.id);
    if (local) {
      files.set(row.id, local.blob);
      continue;
    }
    const { data, error } = await client.storage.from(BUCKET).download(photoPath(userId, row.id));
    if (data) files.set(row.id, data);
    // Missing file (photo being deleted elsewhere): skipped. Anything else is retried later.
    else if (!isMissingFile(error)) throw error;
  }
  return files;
}

/* ---------- Device → Supabase ---------- */

/** Sends every waiting change. A refused record does not block the others. */
export async function push(ctx: SyncContext): Promise<void> {
  let refused: unknown;
  /** Sends a batch; when its content is refused, retries one by one to isolate the culprit. */
  const send = async (spec: TableSpec, ids: string[]): Promise<void> => {
    try {
      await pushBatch(ctx, spec, ids);
    } catch (error) {
      if (!isRefusedData(error)) throw error;
      if (ids.length === 1) refused ??= error;
      else for (const id of ids) await send(spec, [id]);
    }
  };

  for (const spec of TABLES) {
    const ids = (await ctx.db.outbox.where('table').equals(spec.local).primaryKeys()) as string[];
    const size = spec.local === 'photos' ? 1 : PUSH_BATCH;
    for (let i = 0; i < ids.length; i += size) await send(spec, ids.slice(i, i + size));
  }
  if (refused) throw refused;
}

async function pushBatch(ctx: SyncContext, spec: TableSpec, ids: string[]): Promise<void> {
  const { db, client, userId } = ctx;
  const table = localTable(db, spec);

  // Entries and records are read together, so they describe the same state
  const { entries, records } = await db.transaction('r', [table, db.outbox], async () => {
    const found = (await db.outbox.bulkGet(ids)).filter((entry): entry is OutboxEntry => entry !== undefined);
    return { entries: found, records: await table.bulkGet(found.map((entry) => entry.key)) };
  });
  if (entries.length === 0) return;

  if (spec.local === 'photos') await syncPhotoFile(ctx, entries[0]!.key, records[0]?.blob as Blob | undefined);

  const { data, error } = await client
    .from(spec.remote)
    .upsert(
      entries.map((entry, i) => toRow(spec, userId, entry.key, entry.changedAt, records[i])),
      { onConflict: 'user_id,id' },
    )
    .select('id');
  if (error) throw error;

  const accepted = new Set((data as { id: string }[]).map((row) => row.id));
  await db.transaction('rw', db.outbox, async () => {
    const current = await db.outbox.bulkGet(entries.map((entry) => entry.id));
    // Changed again during the request: stays in the outbox
    const sent = entries.filter((entry, i) => accepted.has(entry.key) && current[i]?.changedAt === entry.changedAt);
    await db.outbox.bulkDelete(sent.map((entry) => entry.id));
  });

  // Not accepted: the server has a more recent version, which replaces ours
  const outdated = entries.filter((entry) => !accepted.has(entry.key)).map((entry) => entry.key);
  if (outdated.length > 0) {
    const latest = await client.from(spec.remote).select('*').eq('user_id', userId).in('id', outdated);
    if (latest.error) throw latest.error;
    await applyRows(ctx, spec, latest.data as RemoteRow[]);
  }
}

/** A file is sent before its row and removed before it: a row never announces a file that is not there yet. */
async function syncPhotoFile({ client, userId }: SyncContext, photoId: string, blob: Blob | undefined): Promise<void> {
  const bucket = client.storage.from(BUCKET);
  const path = photoPath(userId, photoId);
  if (!blob) {
    const { error } = await bucket.remove([path]);
    if (error) throw error;
    return;
  }
  // Files never change: nothing to send when only the date did
  const known = await client.from('progress_photos').select('id').eq('user_id', userId).eq('id', photoId).is('deleted_at', null);
  if (known.error) throw known.error;
  if (known.data.length > 0) return;
  const { error } = await bucket.upload(path, blob, { contentType: blob.type || 'image/jpeg' });
  if (error && !isExistingFile(error)) throw error;
}

/* ---------- Errors ---------- */

const details = (error: unknown) => (error ?? {}) as { code?: unknown; status?: unknown; statusCode?: unknown };

/** Storage may answer HTTP 400 with the real status in `statusCode`. */
const hasStatus = (error: unknown, status: number) =>
  details(error).status === status || String(details(error).statusCode) === String(status);

const isMissingFile = (error: unknown) => hasStatus(error, 404) || details(error).code === 'NoSuchKey';
const isExistingFile = (error: unknown) => hasStatus(error, 409) || details(error).code === 'ResourceAlreadyExists';

/** The content itself is refused (invalid value, file too big…), so the other records can still be sent. */
function isRefusedData(error: unknown): boolean {
  const { code } = details(error);
  // Postgres classes 22 (invalid data) and 23 (constraint)
  if (typeof code === 'string' && /^2[23]\w{3}$/.test(code)) return true;
  return hasStatus(error, 413) || hasStatus(error, 415);
}

/* ---------- Device reset ---------- */

/** Erases everything on this device without deleting anything online. */
export async function wipeLocalData(db: PulseDatabase): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of SYNCED_TABLES) await db.table(table).clear();
    // After the tables: clearing them recorded deletions, which must never be sent
    await db.outbox.clear();
    await db.syncMeta.clear();
  });
}
