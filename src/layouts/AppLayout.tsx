import { useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useKeyboardInset } from '../hooks/useKeyboardInset';
import { useScrollRestoration } from '../hooks/useScrollRestoration';
import { MobileNavBar } from '../navigation/MobileNavBar';
import { MobileTabBar } from '../navigation/MobileTabBar';
import { usePageChrome } from '../navigation/pageChrome';
import { Sidebar } from '../navigation/Sidebar';
import { cn } from '../utils/cn';

/** Modules whose tabs share one mounted layout. */
const MODULE_TABS =
  /^\/(nutrition|musculation|boxe|cardio|progression)(\/(ajouter|recettes|objectifs|calendrier|exercices|statistiques|historique|graphiques|enregistrer))?$/;

/** Identity of a screen: tabs of a module are the same screen. */
function screenKey(pathname: string): string {
  const match = MODULE_TABS.exec(pathname);
  return match ? `/${match[1]}` : pathname;
}

const depth = (path: string) => path.split('/').filter(Boolean).length;

/**
 * Main shell: sidebar from tablet up; navigation bar + tab bar on phones.
 * Going deeper slides in; tab changes fade. Going back only fades, because Safari
 * already animates the edge swipe.
 */
export function AppLayout() {
  useKeyboardInset();
  useScrollRestoration();
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const { back } = usePageChrome();

  const screen = screenKey(pathname);
  const last = useRef({ screen, animation: 'animate-fade-in' });
  if (last.current.screen !== screen) {
    const deeper = navigationType !== 'POP' && depth(screen) > Math.max(1, depth(last.current.screen));
    last.current = { screen, animation: deeper ? 'animate-push-in' : 'animate-fade-in' };
  }

  return (
    <div className="min-h-dvh">
      <Sidebar />
      <MobileNavBar />

      {/* Offset = floating sidebar width + its 12px margin */}
      <main className="overflow-x-clip md:pl-[calc(88px+var(--safe-left))] md:pr-[var(--safe-right)] lg:pl-[calc(268px+var(--safe-left))]">
        <div
          key={screen}
          className={cn(
            'mx-auto w-full max-w-6xl px-[var(--page-gutter)] sm:px-8 lg:px-12',
            // The keyboard adds room, so the last field can scroll above it
            'pb-[calc(var(--tabbar-offset)+var(--tabbar-height)+1.5rem+var(--keyboard-inset))] md:pb-16 md:pt-14',
            back ? 'pt-[calc(var(--safe-top)+var(--navbar-height)+0.5rem)]' : 'pt-[calc(var(--safe-top)+0.75rem)]',
            last.current.animation,
          )}
        >
          <Outlet />
        </div>
      </main>

      <MobileTabBar />
    </div>
  );
}
