import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Card } from './Card';
import { IconTile } from './IconTile';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: ReactNode;
  /** Smaller vertical padding, for empty sections inside a page. */
  compact?: boolean;
}

export function EmptyState({ icon, title, description, children, compact = false }: EmptyStateProps) {
  return (
    <Card
      className={cn(
        'flex flex-col items-center px-6 text-center',
        compact ? 'py-10' : 'py-16 sm:py-24',
      )}
    >
      <span className="relative flex items-center justify-center">
        <span className="absolute size-24 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--tone-secondary)_30%,transparent),transparent)]" aria-hidden />
        <IconTile icon={icon} size={compact ? 'md' : 'lg'} className="relative" />
      </span>
      <h2 className={cn('font-semibold tracking-[-0.015em]', compact ? 'mt-4 text-[16px]' : 'mt-6 text-xl')}>
        {title}
      </h2>
      <p className="mt-2 max-w-sm text-[14px] leading-relaxed text-muted">{description}</p>
      {children && <div className={compact ? 'mt-5' : 'mt-8'}>{children}</div>}
    </Card>
  );
}
