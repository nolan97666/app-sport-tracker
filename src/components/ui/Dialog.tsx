import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Sticky footer (actions). */
  footer?: ReactNode;
  size?: 'md' | 'lg';
  /** Extra classes on the portal root (e.g. a theme scope). */
  className?: string;
}

/** Bottom sheet on smartphones, centered panel from tablet up. */
export function Dialog({ open, onClose, title, children, footer, size = 'md', className }: DialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className={cn('fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6', className)} role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <div
        className={cn(
          'relative flex max-h-[92dvh] w-full animate-sheet-in flex-col rounded-t-[28px] border border-hairline bg-surface sm:max-h-[85dvh] sm:animate-page-in sm:rounded-[24px]',
          size === 'md' ? 'sm:max-w-lg' : 'sm:max-w-3xl',
        )}
      >
        <div className="flex items-center justify-between gap-4 px-5 pb-3 pt-5 sm:px-6">
          <h2 className="text-[17px] font-semibold tracking-[-0.015em]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-muted transition-colors hover:text-fg"
            aria-label="Fermer"
          >
            <X className="size-4" strokeWidth={2} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-5 sm:px-6">{children}</div>

        {footer && (
          <div className="flex justify-end gap-2 border-t border-hairline px-5 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-4 sm:px-6 sm:pb-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
