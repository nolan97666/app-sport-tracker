import { useCallback, useSyncExternalStore } from 'react';

const KEY = 'pulse:photos-hidden';
const listeners = new Set<() => void>();

function read(): boolean {
  // Hidden by default
  return localStorage.getItem(KEY) !== 'false';
}

/** Global "blur progress photos" preference, remembered on this device. */
export function usePhotoPrivacy(): [boolean, (hidden: boolean) => void] {
  const hidden = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
  );

  const setHidden = useCallback((value: boolean) => {
    localStorage.setItem(KEY, String(value));
    listeners.forEach((l) => l());
  }, []);

  return [hidden, setHidden];
}
