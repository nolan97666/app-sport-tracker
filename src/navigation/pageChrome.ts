import { useLayoutEffect, useSyncExternalStore } from 'react';

/**
 * What the current page asks from the phone bars (title, back button, hidden tab bar).
 * Pages never render these bars themselves: they declare what they need through
 * `useDocumentTitle`, `BackLink` and `ActionBar`, and the app shell draws them once.
 */
interface PageChrome {
  title: string;
  /** Parent screen, used by the back button when there is no history. */
  back: string | null;
  /** Number of mounted action bars: they replace the tab bar. */
  actionBars: number;
}

let state: PageChrome = { title: '', back: null, actionBars: 0 };
const listeners = new Set<() => void>();

function update(patch: Partial<PageChrome>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function usePageChrome(): PageChrome {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => state,
  );
}

export function useRegisterTitle(title: string): void {
  useLayoutEffect(() => update({ title }), [title]);
}

export function useRegisterBack(to: string | null): void {
  useLayoutEffect(() => {
    if (to === null) return;
    update({ back: to });
    return () => update({ back: null });
  }, [to]);
}

export function useRegisterActionBar(active: boolean): void {
  useLayoutEffect(() => {
    if (!active) return;
    update({ actionBars: state.actionBars + 1 });
    return () => update({ actionBars: state.actionBars - 1 });
  }, [active]);
}
