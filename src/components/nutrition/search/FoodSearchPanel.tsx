import { Info, Plus, Search, UserRound, X } from 'lucide-react';
import { useDeferredValue, useEffect, useState, type ReactNode } from 'react';
import { FOOD_CATEGORIES } from '../../../data/foods';
import { useFoodSearch } from '../../../hooks/data/useFoodCatalog';
import { useOffAvailability, useOffCacheSearch, useOffSearch } from '../../../hooks/data/useOffSearch';
import type { Food, FoodCategory } from '../../../types/food';
import { cn } from '../../../utils/cn';
import { OffSearchSection } from '../off/OffSearchSection';
import { FoodResultCard } from './FoodResultCard';

interface FoodSearchPanelProps {
  onSelect: (food: Food) => void;
  /** Opens the "create a personal food" form. */
  onCreate: () => void;
}

/**
 * Search bar + filters + instant results (personal foods, demo catalog, Open Food Facts products
 * already cached). Enter also searches Open Food Facts, shown in a separate section.
 */
export function FoodSearchPanel({ onSelect, onCreate }: FoodSearchPanelProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | null>(null);
  const [highProtein, setHighProtein] = useState(false);
  const [lowCalorie, setLowCalorie] = useState(false);
  const [personalOnly, setPersonalOnly] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const local = useFoodSearch({ query: deferredQuery, category, highProtein, lowCalorie, personalOnly });
  const filtered = category !== null || highProtein || lowCalorie || personalOnly;

  // Open Food Facts: hidden for "my foods" and categories (OFF products have none)
  const offAvailability = useOffAvailability();
  const offShown = offAvailability !== 'hidden' && !personalOnly && category === null;
  const off = useOffSearch();
  const cached = useOffCacheSearch(deferredQuery, offShown && offAvailability === null);
  const typed = query.trim().replace(/\s+/g, ' ');
  const offQuery = off.state.status === 'idle' ? null : off.state.query;
  const { cancel } = off;
  // Typing again makes the running OFF search useless: drop it
  useEffect(() => {
    if (offQuery !== null && offQuery.toLowerCase() !== typed.toLowerCase()) cancel();
  }, [typed, offQuery, cancel]);
  const offBarcodes = new Set(off.state.status === 'done' ? off.state.foods.map((f) => f.id) : []);
  const cachedShown = offShown
    ? cached.filter(
        (f) =>
          !offBarcodes.has(f.id) &&
          !f.off?.missing.includes('calories') &&
          (!highProtein || f.per100g.protein >= 15) &&
          (!lowCalorie || f.per100g.calories <= 100),
      )
    : [];
  const results = local === null ? null : [...local, ...cachedShown];

  return (
    <div className="flex flex-col gap-4">
      <form
        role="search"
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          if (offShown && offAvailability === null) void off.run(query);
        }}
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-subtle" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un aliment (riz, poulet, skyr…)"
          aria-label="Rechercher un aliment"
          enterKeyHint="search"
          autoFocus={window.matchMedia('(pointer: fine)').matches}
          className="h-13 w-full rounded-2xl glass pl-11 pr-11 text-[16px] text-fg shadow-sm outline-none transition-colors placeholder:text-subtle focus:border-accent [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Effacer la recherche"
            className="hit absolute! right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/[0.06] text-muted hover:text-fg"
          >
            <X className="size-3.5" />
          </button>
        )}
      </form>

      <button
        type="button"
        onClick={onCreate}
        className="flex items-center gap-3 rounded-2xl border border-dashed border-accent/50 bg-accent-soft px-4 py-3 text-left transition-colors hover:border-accent"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-canvas">
          <Plus className="size-4.5" strokeWidth={2.5} aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-accent">Créer un aliment personnalisé</span>
          <span className="hidden text-[12px] text-muted md:block">Enregistrez un aliment absent du catalogue pour le retrouver ensuite.</span>
        </span>
      </button>

      <div className="rail -mx-4 gap-2 px-4 py-0.5 md:-mx-1 md:gap-1.5 md:px-1" role="group" aria-label="Filtres">
        <Chip active={personalOnly} onClick={() => setPersonalOnly((v) => !v)}>
          <UserRound className="size-3.5" aria-hidden />
          Mes aliments
        </Chip>
        <span className="mx-1 w-px shrink-0 self-stretch bg-hairline" aria-hidden />
        <Chip active={highProtein} onClick={() => setHighProtein((v) => !v)}>
          Riche en protéines
        </Chip>
        <Chip active={lowCalorie} onClick={() => setLowCalorie((v) => !v)}>
          ≤ 100 kcal/100 g
        </Chip>
        <span className="mx-1 w-px shrink-0 self-stretch bg-hairline" aria-hidden />
        {FOOD_CATEGORIES.map((c) => (
          <Chip key={c.id} active={category === c.id} onClick={() => setCategory((v) => (v === c.id ? null : c.id))}>
            {c.label}
          </Chip>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 text-[12px] text-muted">
        <p aria-live="polite">
          {results === null ? 'Recherche…' : `${results.length} résultat${results.length > 1 ? 's' : ''}`}
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setCategory(null);
                setHighProtein(false);
                setLowCalorie(false);
                setPersonalOnly(false);
              }}
              className="ml-2 font-semibold text-accent hover:underline"
            >
              Réinitialiser les filtres
            </button>
          )}
        </p>
        <p className="flex items-center gap-1 text-subtle">
          <Info className="size-3.5" aria-hidden />
          {offShown ? 'Vos aliments, catalogue de démonstration, Open Food Facts' : 'Catalogue de démonstration + vos aliments'}
        </p>
      </div>

      {results && results.length > 0 && (
        <ul className="flex flex-col gap-2">
          {results.map((food) => (
            <FoodResultCard key={food.id} food={food} onSelect={onSelect} />
          ))}
        </ul>
      )}
      {results && results.length === 0 && !(offShown && typed.length >= 2) && (
        <div className="rounded-2xl border border-dashed border-hairline-strong px-6 py-10 text-center">
          <p className="text-[15px] font-medium">{personalOnly && !query ? 'Aucun aliment personnel' : 'Aucun aliment trouvé'}</p>
          <p className="mt-1 text-[13px] text-muted">
            {personalOnly && !query
              ? 'Vos aliments personnalisés apparaîtront ici.'
              : 'Essayez un autre mot-clé, ou créez cet aliment dans votre catalogue.'}
          </p>
          <button type="button" onClick={onCreate} className="mt-3 text-[14px] font-semibold text-accent hover:underline">
            Créer un aliment personnalisé
          </button>
        </div>
      )}

      {offShown && (
        <OffSearchSection
          availability={offAvailability}
          state={off.state}
          typed={typed}
          localCount={results?.length ?? 0}
          onSearch={() => void off.run(query)}
          onSelect={onSelect}
        />
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'hit inline-flex h-10 shrink-0 snap-start items-center gap-1.5 rounded-full border px-4 text-[15px] desk:h-8 desk:px-3.5 desk:text-[13px] font-medium whitespace-nowrap transition-colors duration-200',
        active ? 'border-accent bg-accent text-canvas' : 'border-hairline bg-surface text-muted hover:text-fg',
      )}
    >
      {children}
    </button>
  );
}
