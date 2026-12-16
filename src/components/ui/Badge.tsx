import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface BadgeProps {
  children: ReactNode;
  tone?: 'neutral' | 'accent';
  className?: string;
}

const TONES = {
  neutral: 'border border-white/[0.06] bg-white/[0.05] text-muted',
  accent: 'border border-accent/20 bg-accent-soft text-accent',
} as const;

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
