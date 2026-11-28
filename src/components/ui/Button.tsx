import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'icon';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-fg text-canvas hover:opacity-90',
  accent: 'bg-accent text-canvas shadow-[0_8px_24px_-10px_var(--color-accent)] hover:opacity-90',
  secondary: 'glass-subtle text-fg hover:bg-surface-hover',
  ghost: 'text-muted hover:bg-white/[0.05] hover:text-fg',
  danger: 'bg-danger/10 text-danger hover:bg-danger/15',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 rounded-full px-3 text-[13px]',
  md: 'h-10 gap-2 rounded-full px-4.5 text-[14px]',
  icon: 'size-9 rounded-full',
};

/** Shared classes, also used to style links as buttons. */
export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', className?: string) {
  return cn(
    'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap',
    'transition-[background-color,opacity,color,transform] duration-200 ease-apple active:scale-[0.97]',
    'disabled:pointer-events-none disabled:opacity-40',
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
