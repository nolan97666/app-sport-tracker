import type { LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../utils/cn';

export interface SubNavItem {
  to: string;
  label: string;
  /** Shorter label for phones. */
  shortLabel?: string;
  icon: LucideIcon;
  /** Exact match (for the index tab). */
  end?: boolean;
  /** Hidden on phones, where the page is reached another way (e.g. the "+" button). */
  desktopOnly?: boolean;
}

/**
 * Secondary navigation between the pages of a module.
 * Phone: one full-width segmented control. Switching tab replaces the history entry,
 * so "back" leaves the module instead of replaying every tab.
 */
export function SubNav({ items, label }: { items: readonly SubNavItem[]; label: string }) {
  return (
    <nav aria-label={label} className="mb-5 md:mb-8">
      <div className="glass flex gap-0.5 rounded-full p-1 md:inline-flex md:gap-1">
        {items.map(({ to, label: itemLabel, shortLabel, icon: Icon, end, desktopOnly }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            replace
            className={({ isActive }) =>
              cn(
                'hit flex h-10 min-w-0 flex-auto items-center justify-center gap-2 rounded-full px-1.5 text-[14px] font-medium whitespace-nowrap',
                'transition-[background-color,color,opacity] duration-200 ease-apple md:shrink-0 md:px-4 desk:h-9 desk:text-[13px]',
                isActive ? 'bg-white/[0.13] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_6px_16px_-8px_rgb(0_0_0/0.6)]' : 'text-muted hover:text-fg',
                desktopOnly && 'max-md:hidden',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('size-4 max-md:hidden', isActive && 'text-accent')} strokeWidth={1.75} aria-hidden />
                <span className={shortLabel ? 'max-md:hidden' : undefined}>{itemLabel}</span>
                {shortLabel && <span className="md:hidden">{shortLabel}</span>}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
