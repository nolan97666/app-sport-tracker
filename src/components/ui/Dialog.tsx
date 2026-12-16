import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useScrollLock } from '../../hooks/useScrollLock';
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

const CLOSE_DURATION = 220;
/** Drag distance (px) or speed (px/ms) that dismisses the sheet. */
const DISMISS_DISTANCE = 110;
const DISMISS_SPEED = 0.6;

/**
 * Phone: bottom sheet (drag the header down to dismiss) that stays above the keyboard.
 * Tablet and up: centered panel.
 */
export function Dialog({ open, onClose, title, children, footer, size = 'md', className }: DialogProps) {
  const isMobile = useIsMobile();
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; startTime: number } | null>(null);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);

  useScrollLock(open);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  useEffect(() => {
    if (!open) {
      window.clearTimeout(closeTimer.current);
      setClosing(false);
    }
  }, [open]);

  /** Closes after the sheet slid out. */
  const dismiss = useCallback(() => {
    if (!isMobile) return onClose();
    setClosing(true);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(onClose, CLOSE_DURATION);
  }, [isMobile, onClose]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, dismiss]);

  if (!open) return null;

  /* ---------- Drag to dismiss (phone) ---------- */
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!isMobile || (event.target as HTMLElement).closest('button')) return;
    drag.current = { startY: event.clientY, startTime: event.timeStamp };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (panel.current) panel.current.style.transition = 'none';
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !panel.current) return;
    panel.current.style.transform = `translateY(${Math.max(0, event.clientY - drag.current.startY)}px)`;
  };
  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !panel.current) return;
    const distance = event.clientY - drag.current.startY;
    const speed = distance / Math.max(1, event.timeStamp - drag.current.startTime);
    drag.current = null;
    panel.current.style.transition = '';
    panel.current.style.transform = '';
    if (event.type === 'pointerup' && (distance > DISMISS_DISTANCE || (distance > 24 && speed > DISMISS_SPEED))) dismiss();
  };

  return createPortal(
    <div
      className={cn('fixed inset-0 z-50', className)}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={cn(
          'absolute inset-0 animate-fade-in bg-[color-mix(in_srgb,var(--tone-ink)_62%,transparent)] transition-opacity duration-200 md:backdrop-blur-md',
          closing && 'opacity-0',
        )}
        onClick={dismiss}
        aria-hidden
      />

      {/* Visible area: shrinks when the keyboard opens */}
      <div
        className="pointer-events-none absolute inset-x-0 flex items-end justify-center transition-[bottom] duration-200 ease-apple sm:items-center sm:p-6"
        style={{ top: 'var(--visual-offset-top, 0px)', bottom: 'var(--keyboard-inset)' }}
      >
        <div
          ref={panel}
          className={cn(
            'glass-strong pointer-events-auto relative flex w-full animate-sheet-in flex-col rounded-t-[32px] transition-transform duration-[220ms] ease-apple',
            'max-h-[calc(100%-var(--safe-top)-0.75rem)] sm:max-h-[85dvh] sm:animate-pop-in sm:rounded-[28px]',
            size === 'md' ? 'sm:max-w-lg' : 'sm:max-w-3xl',
            closing && 'translate-y-full',
          )}
        >
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            className="shrink-0 touch-none md:touch-auto"
          >
            <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-white/25 md:hidden" aria-hidden />
            <div className="flex items-center justify-between gap-4 py-2 pl-5 pr-3 sm:px-6 sm:pb-3 sm:pt-5">
              <h2 className="min-w-0 text-[20px] font-semibold tracking-[-0.025em] desk:text-[18px]">{title}</h2>
              <button
                type="button"
                onClick={dismiss}
                className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:text-fg desk:size-8"
                aria-label="Fermer"
              >
                <span className="flex size-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.08] transition-colors hover:bg-white/[0.14]">
                  <X className="size-4" strokeWidth={2.25} />
                </span>
              </button>
            </div>
          </div>

          <div
            className={cn(
              'min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6',
              footer ? 'pb-5' : 'pb-[calc(var(--safe-bottom)+1.25rem)] sm:pb-6',
            )}
          >
            {children}
          </div>

          {footer && (
            <div
              className="flex shrink-0 justify-end gap-2 border-t border-hairline px-5 pb-[max(1rem,calc(var(--safe-bottom)+0.25rem))] pt-3 in-data-keyboard:pb-3 max-md:[&>button]:flex-1 sm:px-6 sm:pb-4 sm:pt-4"
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
