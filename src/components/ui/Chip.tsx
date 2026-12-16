import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

/** Classes of a pill option (filters, shortcuts, quick values). */
export function chipClass(active: boolean, className?: string) {
  return cn(
    'hit inline-flex h-10 shrink-0 snap-start items-center justify-center gap-1.5 rounded-full px-4 text-[15px] font-medium whitespace-nowrap',
    'transition-[background-color,color,opacity,box-shadow] duration-200 ease-apple desk:h-8 desk:px-3.5 desk:text-[13px]',
    active ? 'accent-fill' : 'border border-white/[0.06] bg-white/[0.06] text-muted hover:bg-white/[0.1] hover:text-fg',
    className,
  );
}

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active: boolean;
}

export function Chip({ active, className, ...props }: ChipProps) {
  return <button type="button" aria-pressed={active} className={chipClass(active, className)} {...props} />;
}
