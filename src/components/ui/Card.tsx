import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds hover/press feedback for clickable cards. */
  interactive?: boolean;
  /** `hero`: feature card, the theme's light glows inside the glass. */
  variant?: 'default' | 'hero';
}

/** The default padding only applies when the caller does not set its own (`p-*`). */
const OWN_PADDING = /(?:^|\s)p-/;

/** Frosted glass surface (see `glass` / `glass-hero` in styles/index.css). */
export function Card({ interactive = false, variant = 'default', className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        variant === 'hero' ? 'glass-hero' : 'glass',
        'rounded-card',
        !OWN_PADDING.test(className ?? '') && 'p-4 sm:p-6',
        interactive && 'lift',
        className,
      )}
      {...props}
    />
  );
}
