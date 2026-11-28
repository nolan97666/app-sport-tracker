import { Outlet, useLocation } from 'react-router-dom';
import { useScrollToTop } from '../hooks/useScrollToTop';
import { MobileTabBar } from '../navigation/MobileTabBar';
import { Sidebar } from '../navigation/Sidebar';

/** Main shell: sidebar on tablet/desktop, tab bar on smartphones. */
export function AppLayout() {
  useScrollToTop();
  const { pathname } = useLocation();

  return (
    <div className="min-h-dvh">
      <Sidebar />

      {/* Offset = floating sidebar width + its 12px margin */}
      <main className="md:pl-[88px] lg:pl-[268px]">
        {/* Keyed by route so each page fades in on navigation */}
        <div
          key={pathname}
          className="mx-auto w-full max-w-6xl animate-page-in px-5 pb-[calc(env(safe-area-inset-bottom)+7rem)] pt-[calc(env(safe-area-inset-top)+2.5rem)] sm:px-8 md:pb-16 md:pt-14 lg:px-12"
        >
          <Outlet />
        </div>
      </main>

      <MobileTabBar />
    </div>
  );
}
