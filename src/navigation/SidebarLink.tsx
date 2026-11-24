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
          'flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium',
          'transition-colors duration-200 ease-apple lg:justify-start',
          isActive
            ? 'bg-surface-raised text-fg'
            : 'text-muted hover:bg-white/[0.04] hover:text-fg',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'size-[18px] shrink-0 transition-colors duration-200',
              isActive && 'text-accent',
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
