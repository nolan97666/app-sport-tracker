import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'icon';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-fg text-canvas shadow-[0_10px_30px_-14px_rgb(255_255_255/0.55)] hover:bg-fg/90',
  /** The theme's gradient (see `accent-fill`). */
  accent: 'accent-fill hover:brightness-110',
  secondary: 'glass-subtle text-fg hover:bg-surface-hover hover:border-[var(--glass-border-hover)]',
  ghost: 'text-muted hover:bg-white/[0.06] hover:text-fg',
  danger: 'bg-danger/12 text-danger hover:bg-danger/18',
};

/** Finger-sized by default, compact with a mouse (`desk:`). */
const SIZES: Record<ButtonSize, string> = {
  sm: 'h-11 gap-1.5 rounded-full px-4 text-[15px] desk:h-8 desk:px-3 desk:text-[13px]',
  md: 'h-12 gap-2 rounded-full px-5 text-[16px] desk:h-10 desk:px-4.5 desk:text-[14px]',
  icon: 'size-11 rounded-full desk:size-9',
};

/** Shared classes, also used to style links as buttons. */
export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', className?: string) {
  return cn(
    'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap',
    'transition-[background-color,opacity,color,transform,filter,border-color] duration-200 ease-apple active:scale-[0.97]',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    'disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant = 'secondary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}
