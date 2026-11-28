import { useCallback, useSyncExternalStore } from 'react';

export type NutritionThemeMode = 'light' | 'dark';

const KEY = 'pulse:nutrition-theme';
const listeners = new Set<() => void>();

function read(): NutritionThemeMode {
  // Dark glass by default (consistent with the rest of the app); light stays available
  return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark';
}

/**
 * Light / dark mode of the Nutrition module only (the rest of the app keeps its own theme).
 * Remembered on this device; every subscribed component updates instantly.
 */
export function useNutritionTheme(): {
  mode: NutritionThemeMode;
  setMode: (mode: NutritionThemeMode) => void;
  /** Classes to put on any element (or portal) that must use the Nutrition theme. */
  themeClass: string;
} {
  const mode = useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, read);

  const setMode = useCallback((next: NutritionThemeMode) => {
    localStorage.setItem(KEY, next);
    listeners.forEach((l) => l());
  }, []);

  return { mode, setMode, themeClass: mode === 'dark' ? 'nutrition-theme nutrition-theme--dark' : 'nutrition-theme' };
}
