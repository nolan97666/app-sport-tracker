import { Info, Search, X } from 'lucide-react';
import { useDeferredValue, useState } from 'react';
import { FOOD_CATEGORIES } from '../../../data/foods';
import { useFoodSearch } from '../../../hooks/data/useFoodCatalog';
import type { Food, FoodCategory } from '../../../types/food';
import { cn } from '../../../utils/cn';
import { FoodResultCard } from './FoodResultCard';

interface FoodSearchPanelProps {
  onSelect: (food: Food) => void;
}

/** Search bar + filters + instant results on the demo catalog. */
export function FoodSearchPanel({ onSelect }: FoodSearchPanelProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | null>(null);
  const [highProtein, setHighProtein] = useState(false);
  const [lowCalorie, setLowCalorie] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const results = useFoodSearch({ query: deferredQuery, category, highProtein, lowCalorie });
  const filtered = category !== null || highProtein || lowCalorie;

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-subtle" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un aliment (riz, poulet, skyr…)"
          aria-label="Rechercher un aliment"
          autoFocus
          className="h-13 w-full rounded-2xl border border-hairline bg-surface pl-11 pr-11 text-[16px] text-fg shadow-sm outline-none transition-colors placeholder:text-subtle focus:border-accent [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Effacer la recherche"
            className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/[0.06] text-muted hover:text-fg"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" role="group" aria-label="Filtres">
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
              }}
              className="ml-2 font-semibold text-accent hover:underline"
            >
              Réinitialiser les filtres
            </button>
          )}
        </p>
        <p className="flex items-center gap-1 text-subtle">
          <Info className="size-3.5" aria-hidden />
          Catalogue de démonstration
        </p>
      </div>

      {results && results.length > 0 && (
        <ul className="flex flex-col gap-2">
          {results.map((food) => (
            <FoodResultCard key={food.id} food={food} onSelect={onSelect} />
          ))}
        </ul>
      )}
      {results && results.length === 0 && (
        <div className="rounded-2xl border border-dashed border-hairline-strong px-6 py-10 text-center">
          <p className="text-[15px] font-medium">Aucun aliment trouvé</p>
          <p className="mt-1 text-[13px] text-muted">Essayez un autre mot-clé ou utilisez l’ajout manuel.</p>
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'h-8 shrink-0 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-200',
        active ? 'border-accent bg-accent text-[#fff]' : 'border-hairline bg-surface text-muted hover:text-fg',
      )}
    >
      {children}
    </button>
  );
}
