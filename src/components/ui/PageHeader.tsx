import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  description?: string;
  /** Optional element aligned to the right (buttons, badges…). */
  actions?: ReactNode;
}

export function PageHeader({ title, eyebrow, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-[13px] font-medium uppercase tracking-[0.08em] text-subtle">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.025em] sm:text-[40px]">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-xl text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </header>
  );
}
