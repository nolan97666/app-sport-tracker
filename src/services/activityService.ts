import { db } from '../db/database';
import type { FreeActivity } from '../types/activity';
import { createId } from '../utils/id';

export type FreeActivityInput = Omit<FreeActivity, 'id' | 'createdAt' | 'updatedAt'>;

export async function listFreeActivities(): Promise<FreeActivity[]> {
  const activities = await db.freeActivities.toArray();
  return activities.sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  );
}

export async function createFreeActivity(input: FreeActivityInput): Promise<FreeActivity> {
  const timestamp = new Date().toISOString();
  const activity: FreeActivity = { ...input, id: createId(), createdAt: timestamp, updatedAt: timestamp };
  await db.freeActivities.add(activity);
  return activity;
}

export async function updateFreeActivity(id: string, input: FreeActivityInput): Promise<void> {
  await db.freeActivities.update(id, { ...input, updatedAt: new Date().toISOString() });
}

export async function deleteFreeActivity(id: string): Promise<void> {
  await db.freeActivities.delete(id);
}
