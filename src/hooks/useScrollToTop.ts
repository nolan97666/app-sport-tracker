import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scrolls back to the top whenever the route changes. */
export function useScrollToTop(): void {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
}
