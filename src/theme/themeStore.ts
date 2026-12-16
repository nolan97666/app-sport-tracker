import { useCallback, useSyncExternalStore } from 'react';
import { DEFAULT_THEME, isThemeId, THEMES, type ThemeId } from './themes';

/**
 * Active theme: a `data-theme` attribute on <html>, remembered on this device.
 * index.html applies the saved value before the first paint (no flash); this module
 * keeps it in sync and lets React components read and change it instantly.
 */

/** Also read by the inline script of index.html: keep the same key. */
export const THEME_STORAGE_KEY = 'pulse:theme';

const listeners = new Set<() => void>();

function readStored(): ThemeId {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeId(value) ? value : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

let current: ThemeId = readStored();

/** Puts the theme on the page: CSS variables switch at once, nothing reloads. */
function apply(theme: ThemeId): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  const canvas = THEMES.find((t) => t.id === theme)?.canvas;
  if (canvas) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', canvas);
}

/** Called once at startup (the attribute may already be there, set by index.html). */
export function initTheme(): void {
  apply(current);
  // Another tab changed the theme
  window.addEventListener('storage', (event) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    current = readStored();
    apply(current);
    listeners.forEach((listener) => listener());
  });
}

export function setTheme(theme: ThemeId): void {
  current = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode: the theme still applies for this visit
  }
  apply(theme);
  listeners.forEach((listener) => listener());
}

/** Current theme and its setter; every subscribed component updates instantly. */
export function useTheme(): { theme: ThemeId; setTheme: (theme: ThemeId) => void } {
  const theme = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
  return { theme, setTheme: useCallback((next: ThemeId) => setTheme(next), []) };
}
