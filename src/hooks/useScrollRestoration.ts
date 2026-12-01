import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { isScrollLocked } from './useScrollLock';

/** Scroll position of every visited history entry. */
const positions = new Map<string, number>();

/** How long to wait for the data of the page to give it its height back. */
const RESTORE_TIMEOUT = 800;
/** Content that appears above (banners…) shifts the page: keep the position for a moment. */
const SETTLE_TIME = 350;

/**
 * Native-like scrolling: a new screen starts at the top, going back returns
 * exactly where the previous screen was left.
 */
export function useScrollRestoration(): void {
  const { key, pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    const save = () => {
      if (!isScrollLocked()) positions.set(key, window.scrollY);
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => window.removeEventListener('scroll', save);
  }, [key]);

  useLayoutEffect(() => {
    const samePage = previousPath.current === pathname;
    previousPath.current = pathname;

    if (navigationType !== 'POP') {
      // A change of query string (filters, selected day…) keeps the position
      if (!samePage) window.scrollTo(0, 0);
      return;
    }

    const target = positions.get(key) ?? 0;
    const start = performance.now();
    let frame = 0;
    const restore = () => {
      window.scrollTo(0, target);
      const reached = Math.abs(window.scrollY - target) < 2;
      const elapsed = performance.now() - start;
      if (elapsed < (reached ? SETTLE_TIME : RESTORE_TIMEOUT)) frame = requestAnimationFrame(restore);
    };
    restore();
    // Never fight the user's finger
    const cancel = () => cancelAnimationFrame(frame);
    window.addEventListener('touchstart', cancel, { once: true, passive: true });
    return () => {
      cancel();
      window.removeEventListener('touchstart', cancel);
    };
  }, [key, pathname, navigationType]);
}
