import { useLiveQuery } from 'dexie-react-hooks';
import { useSyncExternalStore } from 'react';
import { db } from '../../db/database';
import { syncStore } from '../../sync/syncManager';

/** Account and synchronisation state, with the number of changes waiting to be sent. */
export function useSync() {
  const state = useSyncExternalStore(syncStore.subscribe, syncStore.getSnapshot);
  const pending = useLiveQuery(() => db.outbox.count(), []) ?? 0;
  return { ...state, pending };
}
