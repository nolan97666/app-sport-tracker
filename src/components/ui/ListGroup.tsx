import { ChevronRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

/** iOS-style grouped list: an optional title above one glass surface holding rows. */
export function ListGroup({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      {title && <h2 className="mb-2 px-4 text-[12px] font-semibold uppercase tracking-[0.12em] text-subtle">{title}</h2>}
      <div className="glass overflow-hidden rounded-card">{children}</div>
    </section>
  );
}

interface ListRowProps {
  icon?: LucideIcon;
  label: string;
  detail?: string;
  /** Value shown on the right. */
  value?: string;
  to?: string;
  onClick?: () => void;
  tone?: 'default' | 'danger';
  disabled?: boolean;
}

/** Row of a `ListGroup`: a link, a button, or plain information. */
export function ListRow({ icon: Icon, label, detail, value, to, onClick, tone = 'default', disabled }: ListRowProps) {
  const className = cn(
    'flex min-h-[52px] w-full items-center gap-3.5 px-4 py-2.5 text-left',
    'border-b border-hairline last:border-b-0 transition-[background-color,opacity] hover:bg-white/[0.03] active:bg-white/[0.06] disabled:opacity-40',
    tone === 'danger' && 'text-danger',
  );
  const content = (
    <>
      {Icon && <Icon className={cn('size-5 shrink-0', tone === 'danger' ? 'text-danger' : 'text-accent')} strokeWidth={1.75} aria-hidden />}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px]">{label}</span>
        {detail && <span className="block truncate text-[13px] text-subtle">{detail}</span>}
      </span>
      {value && <span className="shrink-0 text-[15px] tabular-nums text-muted">{value}</span>}
      {to && <ChevronRight className="size-4 shrink-0 text-subtle" aria-hidden />}
    </>
  );
  if (to) {
    return (
      <Link to={to} onClick={onClick} className={className}>
        {content}
      </Link>
    );
  }
  return onClick ? (
    <button type="button" onClick={onClick} disabled={disabled} className={className}>
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}
