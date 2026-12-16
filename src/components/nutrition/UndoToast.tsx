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
      className="glass-bar fixed inset-x-4 bottom-[calc(var(--tabbar-offset)+var(--tabbar-height)+0.75rem)] z-40 mx-auto flex max-w-md animate-page-in items-center gap-3 rounded-2xl px-4 py-3 text-[14px] text-fg md:bottom-8"
    >
      <span className="accent-fill flex size-6 shrink-0 items-center justify-center rounded-full">
        <Check className="size-3.5" strokeWidth={3} aria-hidden />
      </span>
      <p className="min-w-0 flex-1 truncate">{message}</p>
      {onUndo && (
        <button type="button" onClick={onUndo} className="hit shrink-0 font-semibold text-accent hover:underline">
          Annuler
        </button>
      )}
    </div>
  );
}
