import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds hover/press feedback for clickable cards. */
  interactive?: boolean;
}

/** The default padding only applies when the caller does not set its own (`p-*`). */
const OWN_PADDING = /(?:^|\s)p-/;

/** Frosted glass surface (see `glass` in styles/index.css). */
export function Card({ interactive = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'glass rounded-card',
        !OWN_PADDING.test(className ?? '') && 'p-4 sm:p-6',
        interactive &&
          'transition-[border-color,transform,box-shadow] duration-300 ease-apple hover:-translate-y-0.5 hover:border-[var(--glass-border-hover)] active:translate-y-0 active:scale-[0.99]',
        className,
      )}
      {...props}
    />
  );
}
