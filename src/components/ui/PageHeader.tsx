import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  /** Larger screens only: on a phone the title is enough. */
  description?: string;
  /** Optional element aligned to the right (buttons, badges…). Keep labels short on phones. */
  actions?: ReactNode;
  /** Title in the theme's light (home screen). */
  glow?: boolean;
}

/** Page title: iOS "large title" on phones. */
export function PageHeader({ title, eyebrow, description, actions, glow = false }: PageHeaderProps) {
  return (
    <header className="mb-4 flex min-h-12 items-center justify-between gap-3 md:mb-10 md:items-end md:gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-0.5 text-[13px] font-medium text-accent/90 first-letter:uppercase md:mb-2 md:text-[12px] md:font-semibold md:uppercase md:tracking-[0.14em]">{eyebrow}</p>
        )}
        <h1
          className={cn(
            'text-[34px] font-bold leading-[1.12] tracking-[-0.035em] md:text-[44px] md:font-semibold md:tracking-[-0.03em]',
            glow && 'text-gradient pb-1',
          )}
        >
          {title}
        </h1>
        {description && <p className="mt-2 hidden max-w-xl text-[15px] text-muted md:block">{description}</p>}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </header>
  );
}
