import { NavLink } from 'react-router-dom';
import type { NavItem } from '../types/navigation';
import { cn } from '../utils/cn';

interface SidebarLinkProps {
  item: NavItem;
}

export function SidebarLink({ item }: SidebarLinkProps) {
  const { icon: Icon, label, path } = item;

  return (
    <NavLink
      to={path}
      end={path === '/'}
      title={label}
      aria-label={label}
      className={({ isActive }) =>
        cn(
          'relative flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium',
          'transition-[background-color,color,box-shadow] duration-200 ease-apple lg:justify-start',
          isActive
            ? 'bg-[linear-gradient(90deg,color-mix(in_srgb,var(--tone-primary)_30%,transparent),rgb(255_255_255/0.04))] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]'
            : 'text-muted hover:bg-white/[0.05] hover:text-fg',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-gradient-to-b from-[var(--tone-tertiary)] to-[var(--tone-primary)] shadow-[0_0_10px_var(--tone-secondary)] max-lg:hidden"
              aria-hidden
            />
          )}
          <Icon
            className={cn(
              'size-[18px] shrink-0 transition-colors duration-200',
              isActive && 'text-accent drop-shadow-[0_0_6px_color-mix(in_srgb,var(--tone-secondary)_70%,transparent)]',
            )}
            strokeWidth={1.75}
            aria-hidden
          />
          <span className="hidden lg:inline">{label}</span>
        </>
      )}
    </NavLink>
  );
}
