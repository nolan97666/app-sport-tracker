import { ArrowLeft } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FoodDetailDialog } from '../../components/nutrition/search/FoodDetailDialog';
import { FoodSearchPanel } from '../../components/nutrition/search/FoodSearchPanel';
import { ManualFoodForm } from '../../components/nutrition/search/ManualFoodForm';
import { SearchModeTabs, type SearchMode } from '../../components/nutrition/search/SearchModeTabs';
import { UnavailableModePanel } from '../../components/nutrition/search/UnavailableModePanel';
import { UndoToast } from '../../components/nutrition/UndoToast';
import { buttonClass } from '../../components/ui/Button';
import { getMeal, isMealType, mealForTime } from '../../data/meals';
import type { Food } from '../../types/food';
import type { MealType } from '../../types/nutrition';
import { formatLongDate, isSameDay, parseISODate } from '../../utils/date';
import { useNutritionContext } from './NutritionLayout';

/** Search the catalog (or enter a food by hand) and add it to a meal of the selected day. */
export function AddFoodPage() {
  const { date } = useNutritionContext();
  const [params] = useSearchParams();
  const mealParam = params.get('meal');
  const meal: MealType = isMealType(mealParam) ? mealParam : mealForTime();
  const day = parseISODate(date);

  const [mode, setMode] = useState<SearchMode>('search');
  const [selected, setSelected] = useState<Food | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const dismiss = useCallback(() => setToast(null), []);

  const confirm = (label: string, addedMeal: MealType) => setToast(`${label} ajouté · ${getMeal(addedMeal).label}`);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Ajouter un aliment</h2>
          <p className="text-[14px] text-muted">
            {getMeal(meal).label} · {isSameDay(day, new Date()) ? 'Aujourd’hui' : formatLongDate(day)}
          </p>
        </div>
        <Link to="/nutrition" className={buttonClass('secondary', 'sm')}>
          <ArrowLeft className="size-3.5" aria-hidden />
          Retour au journal
        </Link>
      </div>

      <SearchModeTabs value={mode} onChange={setMode} />

      <div className="mt-5">
        {mode === 'search' && <FoodSearchPanel onSelect={setSelected} />}
        {mode === 'manual' && <ManualFoodForm date={date} initialMeal={meal} onAdded={confirm} />}
        {mode !== 'search' && mode !== 'manual' && <UnavailableModePanel mode={mode} onUseSearch={() => setMode('search')} />}
      </div>

      <FoodDetailDialog
        food={selected}
        date={date}
        initialMeal={meal}
        onClose={() => setSelected(null)}
        onAdded={(food, addedMeal) => {
          setSelected(null);
          confirm(food.name, addedMeal);
        }}
      />
      <UndoToast message={toast} onDismiss={dismiss} durationMs={2500} />
    </>
  );
}
