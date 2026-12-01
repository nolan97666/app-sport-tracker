import { Plus } from 'lucide-react';
import { useCallback, useState, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../utils/cn';
import { isTabActive, MOBILE_TABS, type MobileTab } from './mobileTabs';
import { usePageChrome } from './pageChrome';
import { QuickAddSheet } from './QuickAddSheet';

/** Floating phone tab bar with the central "+" button. Hidden on screens that have an action bar. */
export function MobileTabBar() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const closeAdd = useCallback(() => setIsAddOpen(false), []);
  const { pathname } = useLocation();
  const { actionBars } = usePageChrome();

  const activeIndex = MOBILE_TABS.findIndex((tab) => isTabActive(tab, pathname));
  // Column of the active tab: the "+" takes the third one
  const activeColumn = activeIndex >= 2 ? activeIndex + 1 : activeIndex;

  return (
    <>
      {actionBars === 0 && (
        <nav
          aria-label="Navigation principale"
          className="glass-bar fixed inset-x-3 bottom-[var(--tabbar-offset)] z-40 h-[var(--tabbar-height)] rounded-[32px] p-1.5 in-data-keyboard:invisible md:hidden"
        >
          <div className="relative grid h-full grid-cols-5">
            {activeColumn >= 0 && (
              <span
                className="absolute inset-y-0 left-0 w-1/5 rounded-[26px] bg-white/[0.09] transition-transform duration-300 ease-apple"
                style={{ transform: `translateX(${activeColumn * 100}%)` }}
                aria-hidden
              />
            )}
            {MOBILE_TABS.slice(0, 2).map((tab) => (
              <TabLink key={tab.path} tab={tab} pathname={pathname} />
            ))}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => setIsAddOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={isAddOpen}
                aria-label="Ajouter"
                className="flex size-[50px] items-center justify-center rounded-full bg-accent text-canvas shadow-[0_8px_24px_-8px_var(--color-accent)] transition-transform duration-200 ease-apple active:scale-90"
              >
                <Plus className="size-6" strokeWidth={2.5} aria-hidden />
              </button>
            </div>
            {MOBILE_TABS.slice(2).map((tab) => (
              <TabLink key={tab.path} tab={tab} pathname={pathname} />
            ))}
          </div>
        </nav>
      )}
      <QuickAddSheet open={isAddOpen} onClose={closeAdd} />
    </>
  );
}

function TabLink({ tab, pathname }: { tab: MobileTab; pathname: string }) {
  const { label, path, icon: Icon } = tab;
  const active = isTabActive(tab, pathname);

  // iOS habit: tapping the current tab scrolls back to the top
  const onClick = (event: MouseEvent) => {
    if (pathname !== path) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Link
      to={path}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-[color,opacity] duration-200',
        active ? 'text-fg' : 'text-muted',
      )}
    >
      <Icon className={cn('size-[23px]', active && 'text-accent')} strokeWidth={active ? 2 : 1.75} aria-hidden />
      {label}
    </Link>
  );
}
