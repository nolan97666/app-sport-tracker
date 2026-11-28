import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds hover/press feedback for clickable cards. */
  interactive?: boolean;
}

/** Frosted glass surface (see `glass` in styles/index.css). */
export function Card({ interactive = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'glass rounded-card p-5 sm:p-6',
        interactive &&
          'transition-[border-color,transform,box-shadow] duration-300 ease-apple hover:-translate-y-0.5 hover:border-[var(--glass-border-hover)] active:translate-y-0 active:scale-[0.99]',
        className,
      )}
      {...props}
    />
  );
}
