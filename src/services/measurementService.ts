import { db } from '../db/database';
import type { BodyMetricKey, MeasurementEntry, ProgressPhoto } from '../types/measurement';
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

/**
 * Removes a single value (e.g. the arm circumference) from an entry.
 * When the entry is left without any value nor photo, the entry itself is removed.
 * Returns whether the whole entry was deleted.
 */
export async function removeMeasurementValue(entryId: string, key: BodyMetricKey): Promise<{ entryDeleted: boolean }> {
  return db.transaction('rw', db.measurements, db.photos, async () => {
    const entry = await db.measurements.get(entryId);
    if (!entry) throw new Error('Entrée introuvable');
    const next: MeasurementEntry = { ...entry, measurements: { ...entry.measurements }, updatedAt: new Date().toISOString() };
    if (key === 'weight') next.weightKg = null;
    else if (key === 'bodyFat') next.bodyFatPercent = null;
    else delete next.measurements[key];

    const hasValues = next.weightKg !== null || next.bodyFatPercent !== null || Object.keys(next.measurements).length > 0;
    const photoCount = await db.photos.where('entryId').equals(entryId).count();
    if (!hasValues && photoCount === 0) {
      await db.measurements.delete(entryId);
      return { entryDeleted: true };
    }
    await db.measurements.put(next);
    return { entryDeleted: false };
  });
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
