import { RECIPE_CATEGORIES } from '../../../data/recipes';
import type { RecipeCategory } from '../../../types/recipe';
import { cn } from '../../../utils/cn';

interface RecipeCategoryRailProps {
  value: RecipeCategory | null;
  onChange: (category: RecipeCategory | null) => void;
  counts: Partial<Record<RecipeCategory, number>>;
}

/** Horizontal category cards. Clicking the active one clears the filter. */
export function RecipeCategoryRail({ value, onChange, counts }: RecipeCategoryRailProps) {
  return (
    <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none]" role="group" aria-label="Catégories">
      {RECIPE_CATEGORIES.map((c) => {
        const active = value === c.id;
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? null : c.id)}
            className={cn(
              'flex w-36 shrink-0 flex-col overflow-hidden rounded-2xl border bg-surface text-left transition-[border-color,transform,box-shadow] duration-200 ease-apple active:scale-[0.98]',
              active ? 'border-accent shadow-[var(--glow-accent)] ring-2 ring-accent/30' : 'border-hairline hover:border-hairline-strong',
            )}
          >
            <span className={cn('relative flex h-20 items-center justify-center overflow-hidden bg-gradient-to-br text-4xl', c.gradient)} aria-hidden>
              {/* Same theme veil as the recipe illustrations */}
              <span className="absolute inset-0 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--tone-primary)_30%,transparent),color-mix(in_srgb,var(--tone-ink)_58%,transparent))]" />
              <span className="relative drop-shadow-[0_6px_12px_rgb(0_0_0/0.45)]">{c.emoji}</span>
            </span>
            <span className="px-3 py-2.5">
              <span className="block text-[13px] font-semibold leading-tight">{c.label}</span>
              <span className="text-[11px] text-subtle">{counts[c.id] ?? 0} recettes</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
