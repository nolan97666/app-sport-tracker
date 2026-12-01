import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Goes back like a native app: returns to the previous screen of the app,
 * or to `fallback` when the page was opened directly.
 */
export function useGoBack(): (fallback: string) => void {
  const navigate = useNavigate();
  return useCallback(
    (fallback: string) => {
      const index = (window.history.state as { idx?: number } | null)?.idx ?? 0;
      if (index > 0) navigate(-1);
      else navigate(fallback, { replace: true });
    },
    [navigate],
  );
}
