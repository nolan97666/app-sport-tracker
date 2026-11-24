import { Ellipsis } from 'lucide-react';
import { useCallback, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '../utils/cn';
import { MobileMoreSheet } from './MobileMoreSheet';
import { NAV_ITEMS } from './navItems';

const PRIMARY_ITEMS = NAV_ITEMS.filter((item) => item.mobilePrimary);
const SECONDARY_ITEMS = NAV_ITEMS.filter((item) => !item.mobilePrimary);

const tabClass = (isActive: boolean) =>
  cn(
    'flex flex-1 flex-col items-center gap-1 pb-1 pt-2 text-[10px] font-medium transition-colors duration-200',
    isActive ? 'text-fg' : 'text-subtle active:text-muted',
  );

/** Bottom tab bar for smartphones, iOS style. */
export function MobileTabBar() {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { pathname } = useLocation();
  const isMoreActive = SECONDARY_ITEMS.some((item) => pathname.startsWith(item.path));
  const closeMore = useCallback(() => setIsMoreOpen(false), []);

  return (
    <>
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-canvas/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl backdrop-saturate-150 md:hidden"
      >
        <div className="mx-auto flex max-w-lg px-2">
          {PRIMARY_ITEMS.map(({ id, path, label, icon: Icon }) => (
            <NavLink
              key={id}
              to={path}
              end={path === '/'}
              className={({ isActive }) => tabClass(isActive)}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn('size-[22px]', isActive && 'text-accent')}
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  {label}
                </>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => setIsMoreOpen(true)}
            className={tabClass(isMoreActive)}
            aria-haspopup="dialog"
            aria-expanded={isMoreOpen}
          >
            <Ellipsis
              className={cn('size-[22px]', isMoreActive && 'text-accent')}
              strokeWidth={1.75}
              aria-hidden
            />
            Plus
          </button>
        </div>
      </nav>

      {isMoreOpen && (
        <MobileMoreSheet items={SECONDARY_ITEMS} onClose={closeMore} />
      )}
    </>
  );
}
