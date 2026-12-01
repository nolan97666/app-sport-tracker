import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useRegisterActionBar } from '../../navigation/pageChrome';
import { cn } from '../../utils/cn';
import { Button } from './Button';

/**
 * Main actions of a screen, always under the thumb.
 * Phone: floating bar that replaces the tab bar and rides above the keyboard.
 * Larger screens: plain row, where it is placed.
 */
export function ActionBar({ children, className }: { children: ReactNode; className?: string }) {
  const isMobile = useIsMobile();
  useRegisterActionBar(isMobile);

  if (!isMobile) return <div className={cn('flex justify-end gap-2', className)}>{children}</div>;

  // Portaled: the page animation must not drag the bar along
  return createPortal(
    <div
      className="glass-bar fixed inset-x-3 z-40 flex animate-fade-in items-center gap-2 rounded-[30px] p-1.5 transition-[bottom] duration-200 ease-apple [&>:last-child]:flex-1"
      style={{ bottom: 'max(var(--tabbar-offset), calc(var(--keyboard-inset) + 0.5rem))' }}
    >
      {children}
    </div>,
    document.body,
  );
}

interface FormActionsProps {
  /** id of the <form> to submit (the bar lives outside of it on phones). */
  formId: string;
  submitLabel: string;
  onCancel: () => void;
  disabled?: boolean;
}

/** Cancel + submit. On phones the navigation bar already offers "back", so only submit remains. */
export function FormActions({ formId, submitLabel, onCancel, disabled }: FormActionsProps) {
  const isMobile = useIsMobile();
  return (
    <ActionBar>
      {!isMobile && (
        <Button variant="ghost" onClick={onCancel}>
          Annuler
        </Button>
      )}
      <Button type="submit" form={formId} variant="accent" disabled={disabled}>
        {submitLabel}
      </Button>
    </ActionBar>
  );
}
