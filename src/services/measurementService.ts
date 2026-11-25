import { db } from '../db/database';
import type { MeasurementEntry, ProgressPhoto } from '../types/measurement';
import { createId } from '../utils/id';

export type MeasurementInput = Omit<MeasurementEntry, 'id' | 'createdAt' | 'updatedAt'>;

/** Entries sorted by date, most recent first. */
export async function listMeasurements(): Promise<MeasurementEntry[]> {
  const entries = await db.measurements.toArray();
  return entries.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export function getMeasurement(id: string): Promise<MeasurementEntry | undefined> {
  return db.measurements.get(id);
}

/**
 * Creates or updates an entry together with its photos, in one transaction.
 * `newPhotos` are added; `removedPhotoIds` are deleted.
 */
export async function saveMeasurement(
  id: string | null,
  input: MeasurementInput,
  newPhotos: Blob[],
  removedPhotoIds: string[],
): Promise<string> {
  const timestamp = new Date().toISOString();
  const entryId = id ?? createId();

  await db.transaction('rw', db.measurements, db.photos, async () => {
    const existing = id ? await db.measurements.get(id) : undefined;
    await db.measurements.put({
      ...input,
      id: entryId,
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
    });

    if (removedPhotoIds.length) await db.photos.bulkDelete(removedPhotoIds);

    // Keep photo dates in sync with the entry date
    await db.photos.where('entryId').equals(entryId).modify({ date: input.date });

    await db.photos.bulkAdd(
      newPhotos.map<ProgressPhoto>((blob) => ({
        id: createId(),
        entryId,
        date: input.date,
        blob,
        createdAt: timestamp,
      })),
    );
  });

  return entryId;
}

export async function deleteMeasurement(id: string): Promise<void> {
  await db.transaction('rw', db.measurements, db.photos, async () => {
    await db.photos.where('entryId').equals(id).delete();
    await db.measurements.delete(id);
  });
}

export function listPhotosForEntry(entryId: string): Promise<ProgressPhoto[]> {
  return db.photos.where('entryId').equals(entryId).sortBy('createdAt');
}

/** All photos, most recent date first. */
export async function listAllPhotos(): Promise<ProgressPhoto[]> {
  const photos = await db.photos.toArray();
  return photos.sort((a, b) => b.date.localeCompare(a.date) || a.createdAt.localeCompare(b.createdAt));
}
