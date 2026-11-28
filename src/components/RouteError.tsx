import { TriangleAlert } from 'lucide-react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { buttonClass } from './ui/Button';
import { EmptyState } from './ui/EmptyState';

/**
 * Error screen of a route (React Router `ErrorBoundary`): shown instead of the page
 * when loading it or reading its data fails. The navigation stays usable.
 */
export function RouteError() {
  const error = useRouteError();
  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : null;

  return (
    <EmptyState
      icon={TriangleAlert}
      title="Impossible d’afficher cette page"
      description={`Les données n’ont pas pu être chargées.${detail ? ` (${detail})` : ''} Vos données enregistrées ne sont pas affectées.`}
    >
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => window.location.reload()} className={buttonClass('accent')}>
          Réessayer
        </button>
        <Link to="/" className={buttonClass()}>
          Retour au Dashboard
        </Link>
      </div>
    </EmptyState>
  );
}
