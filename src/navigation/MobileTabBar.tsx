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
          {/* Light reflected on the top edge of the bar */}
          <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" aria-hidden />
          <div className="relative grid h-full grid-cols-5">
            {activeColumn >= 0 && (
              <span
                className="absolute inset-y-0 left-0 w-1/5 rounded-[26px] border border-white/[0.07] bg-[radial-gradient(120%_90%_at_50%_100%,color-mix(in_srgb,var(--tone-primary)_32%,transparent),rgb(255_255_255/0.05)_70%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] transition-transform duration-[400ms] ease-spring"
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
                className="accent-fill flex size-[50px] items-center justify-center rounded-full ring-4 ring-white/[0.04] transition-transform duration-200 ease-apple active:scale-90"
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
      <Icon
        className={cn(
          'size-[23px] transition-[color,filter] duration-300',
          active && 'text-accent drop-shadow-[0_0_8px_color-mix(in_srgb,var(--tone-secondary)_70%,transparent)]',
        )}
        strokeWidth={active ? 2 : 1.75}
        aria-hidden
      />
      {label}
    </Link>
  );
}
