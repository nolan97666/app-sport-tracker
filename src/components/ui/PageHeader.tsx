import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  /** Larger screens only: on a phone the title is enough. */
  description?: string;
  /** Optional element aligned to the right (buttons, badges…). Keep labels short on phones. */
  actions?: ReactNode;
}

/** Page title: iOS "large title" on phones. */
export function PageHeader({ title, eyebrow, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-4 flex min-h-12 items-center justify-between gap-3 md:mb-10 md:items-end md:gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-0.5 text-[13px] font-medium text-subtle md:mb-1.5 md:uppercase md:tracking-[0.08em]">{eyebrow}</p>
        )}
        <h1 className="text-[34px] font-bold leading-[1.15] tracking-[-0.03em] md:text-[40px] md:font-semibold md:tracking-[-0.025em]">
          {title}
        </h1>
        {description && <p className="mt-2 hidden max-w-xl text-[15px] text-muted md:block">{description}</p>}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </header>
  );
}
