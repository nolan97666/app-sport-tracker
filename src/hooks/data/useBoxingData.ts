import { useLiveQuery } from 'dexie-react-hooks';
import { getBoxingSession, listBoxingSessions } from '../../services/boxingService';

/** All boxing sessions, most recent first. `undefined` while loading. */
export function useBoxingSessions() {
  return useLiveQuery(listBoxingSessions, []);
}

/** One session: `null` if not found, `undefined` while loading. */
export function useBoxingSession(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await getBoxingSession(id)) ?? null) : null), [id]);
}
