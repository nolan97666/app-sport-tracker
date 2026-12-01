import { Check } from 'lucide-react';
import { useEffect } from 'react';

interface UndoToastProps {
  message: string | null;
  onDismiss: () => void;
  /** Shows an "Annuler" action when given. */
  onUndo?: () => void;
  durationMs?: number;
}

/** Small floating confirmation, above the mobile tab bar. */
export function UndoToast({ message, onDismiss, onUndo, durationMs = 5000 }: UndoToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss, durationMs]);

  if (!message) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-[calc(var(--tabbar-offset)+var(--tabbar-height)+0.75rem)] z-40 mx-auto flex max-w-md animate-page-in items-center gap-3 rounded-2xl bg-[#14171c] px-4 py-3 text-[14px] text-[#fff] shadow-xl ring-1 ring-[rgb(255_255_255/0.1)] md:bottom-8"
    >
      <Check className="size-4 shrink-0 text-emerald-400" aria-hidden />
      <p className="min-w-0 flex-1 truncate">{message}</p>
      {onUndo && (
        <button type="button" onClick={onUndo} className="hit shrink-0 font-semibold text-emerald-400 hover:underline">
          Annuler
        </button>
      )}
    </div>
  );
}
