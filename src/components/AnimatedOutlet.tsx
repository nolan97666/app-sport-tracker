import { Outlet, useLocation } from 'react-router-dom';

/** Outlet of a module: only the tab content fades, its header and tabs stay still. */
export function AnimatedOutlet({ context }: { context?: unknown }) {
  const { pathname } = useLocation();
  return (
    <div key={pathname} className="animate-fade-in">
      <Outlet context={context} />
    </div>
  );
}
