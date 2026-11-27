import { Heart } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { RecipeCard } from '../../components/nutrition/recipes/RecipeCard';
import { RecipeCategoryRail } from '../../components/nutrition/recipes/RecipeCategoryRail';
import { RecipeDetailDialog } from '../../components/nutrition/recipes/RecipeDetailDialog';
import { UndoToast } from '../../components/nutrition/UndoToast';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { getMeal } from '../../data/meals';
import { CALORIE_RANGES, RECIPE_CATEGORIES } from '../../data/recipes';
import { useRecipeFavorites, useRecipes } from '../../hooks/data/useRecipes';
import type { MealType } from '../../types/nutrition';
import type { RecipeCategory, RecipeDetail } from '../../types/recipe';
import { formatLongDate, isSameDay, parseISODate } from '../../utils/date';
import { useNutritionContext } from './NutritionLayout';

type Tab = 'discover' | 'favorites';

/** Demo recipes: categories, calorie ranges, favorites and detail sheet. */
export function RecipesPage() {
  const { date } = useNutritionContext();
  const day = parseISODate(date);
  const dateLabel = `Journal ${isSameDay(day, new Date()) ? 'd’aujourd’hui' : `du ${formatLongDate(day).toLowerCase()}`}`;

  const recipes = useRecipes();
  const { favorites, toggle } = useRecipeFavorites();
  const [tab, setTab] = useState<Tab>('discover');
  const [category, setCategory] = useState<RecipeCategory | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const dismiss = useCallback(() => setToast(null), []);

  const counts = useMemo(() => {
    const result: Partial<Record<RecipeCategory, number>> = {};
    for (const r of recipes ?? []) for (const c of r.categories) result[c] = (result[c] ?? 0) + 1;
    return result;
  }, [recipes]);

  const visible = useMemo(
    () => (recipes ?? []).filter((r) => category === null || r.categories.includes(category)),
    [recipes, category],
  );
  const favoriteRecipes = (recipes ?? []).filter((r) => favorites.has(r.id));
  const open = recipes?.find((r) => r.id === openId) ?? null;

  const card = (recipe: RecipeDetail, className?: string) => (
    <RecipeCard
      key={recipe.id}
      recipe={recipe}
      favorite={favorites.has(recipe.id)}
      onOpen={() => setOpenId(recipe.id)}
      onToggleFavorite={() => toggle(recipe.id)}
      className={className}
    />
  );

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Recettes</h2>
        <SegmentedControl<Tab>
          label="Recettes"
          options={[
            { value: 'discover', label: 'Découvrir' },
            { value: 'favorites', label: `Mes favoris${favorites.size ? ` (${favorites.size})` : ''}` },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      {tab === 'discover' && recipes && (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="categories-heading">
            <h3 id="categories-heading" className="mb-3 text-[17px] font-semibold tracking-[-0.015em]">
              Catégories
            </h3>
            <RecipeCategoryRail value={category} onChange={setCategory} counts={counts} />
          </section>

          {category !== null ? (
            <section aria-labelledby="category-results">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h3 id="category-results" className="text-[17px] font-semibold tracking-[-0.015em]">
                  {RECIPE_CATEGORIES.find((c) => c.id === category)?.label}
                </h3>
                <button type="button" onClick={() => setCategory(null)} className="text-[13px] font-semibold text-accent hover:underline">
                  Tout afficher
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{visible.map((r) => card(r))}</div>
            </section>
          ) : (
            CALORIE_RANGES.map((range) => {
              const inRange = visible
                .filter((r) => r.perServing.calories >= range.min && r.perServing.calories < range.max)
                .sort((a, b) => a.perServing.calories - b.perServing.calories);
              if (inRange.length === 0) return null;
              return (
                <section key={range.label} aria-label={`Recettes ${range.label}`}>
                  <h3 className="mb-3 flex items-baseline gap-2 text-[17px] font-semibold tracking-[-0.015em]">
                    {range.label}
                    <span className="text-[12px] font-normal text-subtle">par portion</span>
                  </h3>
                  <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
                    {inRange.map((r) => card(r, 'w-44 shrink-0'))}
                  </div>
                </section>
              );
            })
          )}
          <p className="text-[12px] text-subtle">Recettes et valeurs nutritionnelles de démonstration.</p>
        </div>
      )}

      {tab === 'favorites' &&
        (favoriteRecipes.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{favoriteRecipes.map((r) => card(r))}</div>
        ) : (
          <div className="flex flex-col items-center rounded-card border border-hairline bg-surface px-6 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
              <Heart className="size-5" aria-hidden />
            </span>
            <p className="mt-4 text-[16px] font-semibold">Aucune recette favorite</p>
            <p className="mt-1 max-w-sm text-[14px] text-muted">
              Touchez le cœur d’une recette pour la retrouver ici. Les favoris sont conservés le temps de la session.
            </p>
            <button type="button" onClick={() => setTab('discover')} className="mt-5 text-[14px] font-semibold text-accent hover:underline">
              Découvrir des recettes
            </button>
          </div>
        ))}

      <RecipeDetailDialog
        recipe={open}
        favorite={open ? favorites.has(open.id) : false}
        onToggleFavorite={() => open && toggle(open.id)}
        date={date}
        dateLabel={dateLabel}
        onClose={() => setOpenId(null)}
        onAdded={(recipe, meal: MealType) => {
          setOpenId(null);
          setToast(`${recipe.name} ajouté · ${getMeal(meal).label}`);
        }}
      />
      <UndoToast message={toast} onDismiss={dismiss} durationMs={2500} />
    </>
  );
}
