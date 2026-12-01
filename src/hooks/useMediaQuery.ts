import { useCallback, useSyncExternalStore } from 'react';

/** Reactive media query. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (listener: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', listener);
      return () => list.removeEventListener('change', listener);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

/** Phone layout (same breakpoint as Tailwind's `md:`). */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 767px)');
}
