import { db } from '../db/database';
import type { BoxingSession } from '../types/boxing';
import { createId } from '../utils/id';

/**
 * Boxing sessions storage. Only this file talks to the database for the Boxing module,
 * so a future backend (Oracle) only has to re-implement these functions.
 */

export type BoxingSessionInput = Omit<BoxingSession, 'id' | 'createdAt' | 'updatedAt'>;

/** Most recent first: date, then creation time (several sessions per day). */
export function sortSessionsDesc(list: BoxingSession[]): BoxingSession[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
}

export async function listBoxingSessions(): Promise<BoxingSession[]> {
  return sortSessionsDesc(await db.boxingSessions.toArray());
}

export function getBoxingSession(id: string): Promise<BoxingSession | undefined> {
  return db.boxingSessions.get(id);
}

function validate(input: BoxingSessionInput): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error('Date invalide.');
  if (!Number.isFinite(input.durationMinutes) || input.durationMinutes <= 0 || input.durationMinutes > 600) {
    throw new Error('La durée doit être comprise entre 1 et 600 minutes.');
  }
  if (![1, 2, 3, 4, 5].includes(input.intensity)) throw new Error('L’intensité doit être comprise entre 1 et 5.');
}

/** Creates (id = null) or updates a session. Returns its id. */
export async function saveBoxingSession(id: string | null, input: BoxingSessionInput): Promise<string> {
  validate(input);
  const timestamp = new Date().toISOString();
  const existing = id ? await db.boxingSessions.get(id) : undefined;
  if (id && !existing) throw new Error('Cette séance n’existe plus.');
  const sessionId = id ?? createId();
  await db.boxingSessions.put({
    ...input,
    durationMinutes: Math.round(input.durationMinutes),
    comment: input.comment.trim(),
    id: sessionId,
    createdAt: existing?.createdAt ?? timestamp,
    updatedAt: timestamp,
  });
  return sessionId;
}

export async function deleteBoxingSession(id: string): Promise<void> {
  await db.boxingSessions.delete(id);
}
