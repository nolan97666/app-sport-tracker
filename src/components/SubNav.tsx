import type { LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../utils/cn';

export interface SubNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Exact match (for the index tab). */
  end?: boolean;
}

/** Secondary navigation between the pages of a module. */
export function SubNav({ items, label }: { items: readonly SubNavItem[]; label: string }) {
  return (
    <nav aria-label={label} className="-mx-5 mb-8 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <div className="inline-flex gap-1 rounded-full bg-white/[0.05] p-1">
        {items.map(({ to, label: itemLabel, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition-[background-color,color] duration-200 ease-apple',
                isActive ? 'bg-surface-hover text-fg' : 'text-muted hover:text-fg',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('size-4', isActive && 'text-accent')} strokeWidth={1.75} aria-hidden />
                {itemLabel}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
