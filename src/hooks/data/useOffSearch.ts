import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { OffError, searchOff, searchOffCache, type OffErrorKind } from '../../services/offService';
import { supabase } from '../../sync/supabase';
import type { Food } from '../../types/food';
import { useSync } from './useSync';

function subscribeOnline(listener: () => void) {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
}

export function useOnline(): boolean {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine);
}

/** Why Open Food Facts cannot be reached right now, or null when it can. `hidden`: app without Supabase. */
export function useOffAvailability(): 'hidden' | 'offline' | 'signed_out' | null {
  const online = useOnline();
  const { ready, user } = useSync();
  if (!supabase) return 'hidden';
  if (!online) return 'offline';
  if (ready && !user) return 'signed_out';
  return null;
}

/** Products of the shared cache matching the query, refreshed shortly after typing stops. */
export function useOffCacheSearch(query: string, enabled: boolean): Food[] {
  const [foods, setFoods] = useState<Food[]>([]);
  const trimmed = query.trim();
  useEffect(() => {
    if (!enabled || trimmed.length < 2) {
      setFoods([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchOffCache(trimmed, controller.signal)
        .then((result) => !controller.signal.aborted && setFoods(result))
        .catch(() => undefined);
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, enabled]);
  return foods;
}

export type OffSearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'done'; query: string; foods: Food[] }
  | { status: 'error'; query: string; kind: OffErrorKind };

/** Results already fetched in this session: the same search is not sent twice (OFF search is rate-limited). */
const sessionResults = new Map<string, Food[]>();

/**
 * Open Food Facts search, run on demand (Enter), never on each keystroke.
 * `run` cancels the previous request; `cancel` drops a request that became useless.
 */
export function useOffSearch() {
  const [state, setState] = useState<OffSearchState>({ status: 'idle' });
  const controller = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    setState({ status: 'idle' });
  }, []);

  const run = useCallback(async (raw: string) => {
    const query = raw.trim().replace(/\s+/g, ' ');
    if (query.length < 2) return;
    controller.current?.abort();
    const key = query.toLowerCase();
    const known = sessionResults.get(key);
    if (known) {
      setState({ status: 'done', query, foods: known });
      return;
    }
    const current = new AbortController();
    controller.current = current;
    setState({ status: 'loading', query });
    try {
      const foods = await searchOff(query, current.signal);
      if (current.signal.aborted) return;
      sessionResults.set(key, foods);
      setState({ status: 'done', query, foods });
    } catch (error) {
      if (current.signal.aborted) return;
      setState({ status: 'error', query, kind: error instanceof OffError ? error.kind : 'failed' });
    }
  }, []);

  useEffect(() => () => controller.current?.abort(), []);

  return { state, run, cancel };
}
