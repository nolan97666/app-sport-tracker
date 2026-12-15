import { CloudOff, Globe, LoaderCircle, LogIn } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { OffSearchState } from '../../../hooks/data/useOffSearch';
import type { OffErrorKind } from '../../../services/offService';
import type { Food } from '../../../types/food';
import { FoodResultCard } from '../search/FoodResultCard';
import { OffAttribution } from './OffBits';

interface OffSearchSectionProps {
  /** null: available. */
  availability: 'offline' | 'signed_out' | null;
  state: OffSearchState;
  /** Current text of the search field (normalized). */
  typed: string;
  /** Results already shown above (local + cache). */
  localCount: number;
  onSearch: () => void;
  onSelect: (food: Food) => void;
}

export const OFF_ERRORS: Record<OffErrorKind, string> = {
  offline: 'Recherche Open Food Facts indisponible hors connexion.',
  signed_out: 'Connecte-toi pour chercher dans Open Food Facts.',
  not_configured: 'Open Food Facts n’est pas configuré sur cette installation.',
  rate_limited: 'Trop de recherches Open Food Facts en ce moment. Réessaie dans une minute.',
  unavailable: 'Open Food Facts ne répond pas pour le moment. Réessaie un peu plus tard.',
  failed: 'La recherche Open Food Facts a échoué. Réessaie un peu plus tard.',
};

/** Separate "Open Food Facts" section under the local results, filled on demand (Enter). */
export function OffSearchSection({ availability, state, typed, localCount, onSearch, onSelect }: OffSearchSectionProps) {
  return (
    <section aria-labelledby="off-section-title" className="flex flex-col gap-2">
      <h3 id="off-section-title" className="mt-2 flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide text-muted">
        <Globe className="size-3.5" aria-hidden />
        Open Food Facts
      </h3>
      <div aria-live="polite">{body()}</div>
      {state.status === 'done' && state.foods.length > 0 && <OffAttribution />}
    </section>
  );

  function body() {
    if (availability === 'offline') return <Notice icon={<CloudOff className="size-4" aria-hidden />}>{OFF_ERRORS.offline}</Notice>;
    if (availability === 'signed_out') {
      return (
        <Notice icon={<LogIn className="size-4" aria-hidden />}>
          <Link to="/parametres" className="font-semibold text-accent hover:underline">
            {OFF_ERRORS.signed_out}
          </Link>
        </Notice>
      );
    }
    if (state.status === 'loading') {
      return (
        <Notice icon={<LoaderCircle className="size-4 animate-spin" aria-hidden />}>
          Recherche de « {state.query} » dans Open Food Facts…
        </Notice>
      );
    }
    if (state.status === 'error') {
      return (
        <Notice>
          {OFF_ERRORS[state.kind]}{' '}
          {state.kind !== 'signed_out' && state.kind !== 'offline' && (
            <button type="button" onClick={onSearch} className="font-semibold text-accent hover:underline">
              Réessayer
            </button>
          )}
        </Notice>
      );
    }
    if (state.status === 'done') {
      if (state.foods.length === 0) {
        return <Notice>Aucun produit avec des valeurs nutritionnelles pour « {state.query} » dans Open Food Facts.</Notice>;
      }
      return (
        <ul className="flex flex-col gap-2">
          {state.foods.map((food) => (
            <FoodResultCard key={food.id} food={food} onSelect={onSelect} />
          ))}
        </ul>
      );
    }
    if (typed.length < 2) return <Notice>Tape au moins 2 lettres puis Entrée pour chercher parmi les produits du commerce.</Notice>;
    return (
      <Notice>
        {localCount === 0 ? 'Rien dans vos aliments ni le catalogue. ' : ''}
        <button type="button" onClick={onSearch} className="font-semibold text-accent hover:underline">
          Chercher « {typed} » dans Open Food Facts
        </button>{' '}
        <span className="text-subtle">(ou touche Entrée)</span>
      </Notice>
    );
  }
}

function Notice({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 rounded-2xl border border-dashed border-hairline-strong px-4 py-3 text-[13px] text-muted">
      {icon}
      <span>{children}</span>
    </p>
  );
}
