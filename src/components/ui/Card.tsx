import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds hover/press feedback for clickable cards. */
  interactive?: boolean;
}

export function Card({ interactive = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-card border border-hairline bg-surface p-5 sm:p-6',
        interactive &&
          'transition-[background-color,border-color,transform] duration-300 ease-apple hover:border-hairline-strong hover:bg-surface-raised active:scale-[0.99]',
        className,
      )}
      {...props}
    />
  );
}
