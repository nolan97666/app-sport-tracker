import { useLayoutEffect } from 'react';

let locks = 0;
let lockedAt = 0;

/** True while a sheet is open (the page is pinned, its scroll position is not meaningful). */
export const isScrollLocked = () => locks > 0;

/**
 * Freezes the page behind a sheet. `overflow: hidden` is not enough on iOS, where the page
 * still scrolls under the finger: the body is pinned and its position restored afterwards.
 * Nested sheets share the same lock.
 */
export function useScrollLock(active: boolean): void {
  useLayoutEffect(() => {
    if (!active) return;
    const { style } = document.body;
    if (locks++ === 0) {
      lockedAt = window.scrollY;
      const scrollbar = window.innerWidth - document.documentElement.clientWidth;
      Object.assign(style, { position: 'fixed', top: `-${lockedAt}px`, left: '0', right: '0', paddingRight: `${scrollbar}px` });
    }
    const path = window.location.pathname;
    return () => {
      if (--locks > 0) return;
      Object.assign(style, { position: '', top: '', left: '', right: '', paddingRight: '' });
      // When the sheet led to another page, that page manages its own position
      if (window.location.pathname === path) window.scrollTo(0, lockedAt);
    };
  }, [active]);
}
