import { db } from '../db/database';
import { sortActivitiesDesc } from '../domain/cardio/stats';
import type { CardioActivity } from '../types/cardio';
import { createId } from '../utils/id';

/**
 * Cardio activities storage. Only this file talks to the database for Cardio,
 * so a future backend (Oracle) only has to re-implement these functions.
 */

export type CardioActivityInput = Omit<CardioActivity, 'id' | 'createdAt' | 'updatedAt' | 'source' | 'track'>;

/** All activities, most recent first. */
export async function listCardioActivities(): Promise<CardioActivity[]> {
  return sortActivitiesDesc(await db.cardioActivities.toArray());
}

export async function listCardioActivitiesOn(date: string): Promise<CardioActivity[]> {
  return sortActivitiesDesc(await db.cardioActivities.where('date').equals(date).toArray());
}

export function getCardioActivity(id: string): Promise<CardioActivity | undefined> {
  return db.cardioActivities.get(id);
}

/** Creates (id = null) or updates a manually entered activity. Returns its id. */
export async function saveCardioActivity(id: string | null, input: CardioActivityInput): Promise<string> {
  const timestamp = new Date().toISOString();
  const existing = id ? await db.cardioActivities.get(id) : undefined;
  const activityId = id ?? createId();
  await db.cardioActivities.put({
    ...input,
    name: input.name?.trim() || null,
    notes: input.notes.trim(),
    id: activityId,
    // Manual entry today; GPS activities will keep their source and track
    source: existing?.source ?? 'manual',
    track: existing?.track ?? null,
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
  });
  return activityId;
}

export async function deleteCardioActivity(id: string): Promise<void> {
  await db.cardioActivities.delete(id);
}
