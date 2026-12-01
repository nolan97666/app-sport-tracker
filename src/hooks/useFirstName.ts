import { useCallback, useSyncExternalStore } from 'react';

const KEY = 'pulse:first-name';
const listeners = new Set<() => void>();

/** First name used in the greeting (display preference, kept on this device). Empty until set. */
export function useFirstName(): [string, (name: string) => void] {
  const name = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => localStorage.getItem(KEY) ?? '',
  );
  const setName = useCallback((value: string) => {
    const trimmed = value.trim();
    if (trimmed) localStorage.setItem(KEY, trimmed);
    else localStorage.removeItem(KEY);
    listeners.forEach((listener) => listener());
  }, []);
  return [name, setName];
}
