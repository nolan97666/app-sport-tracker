import { ArrowLeft } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { NutritionConfirmDialog } from '../../components/nutrition/NutritionDialog';
import { BarcodePanel } from '../../components/nutrition/off/BarcodePanel';
import { CustomFoodDialog } from '../../components/nutrition/search/CustomFoodDialog';
import { FoodDetailDialog } from '../../components/nutrition/search/FoodDetailDialog';
import { FoodSearchPanel } from '../../components/nutrition/search/FoodSearchPanel';
import { ManualFoodForm } from '../../components/nutrition/search/ManualFoodForm';
import { SearchModeTabs, type SearchMode } from '../../components/nutrition/search/SearchModeTabs';
import { UnavailableModePanel } from '../../components/nutrition/search/UnavailableModePanel';
import { UndoToast } from '../../components/nutrition/UndoToast';
import { buttonClass } from '../../components/ui/Button';
import { getMeal, isMealType, mealForTime } from '../../data/meals';
import { deleteCustomFood } from '../../services/foodCatalogService';
import type { CustomFood, Food } from '../../types/food';
import type { MealType } from '../../types/nutrition';
import { formatLongDate, isSameDay, parseISODate } from '../../utils/date';
import { useNutritionContext } from './NutritionLayout';

/** Search the catalog / Open Food Facts, type a barcode or enter a food by hand, and add it to a meal of the selected day. */
export function AddFoodPage() {
  const { date } = useNutritionContext();
  const [params] = useSearchParams();
  const mealParam = params.get('meal');
  const meal: MealType = isMealType(mealParam) ? mealParam : mealForTime();
  const day = parseISODate(date);

  const [mode, setMode] = useState<SearchMode>('search');
  const [selected, setSelected] = useState<Food | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  /** Personal food form: `'new'` to create, a food to edit. */
  const [customForm, setCustomForm] = useState<CustomFood | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<CustomFood | null>(null);
  const dismiss = useCallback(() => setToast(null), []);

  const confirm = (label: string, addedMeal: MealType) => setToast(`${label} ajouté · ${getMeal(addedMeal).label}`);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[30px] font-bold leading-[1.15] tracking-[-0.03em] md:text-[22px] md:font-semibold md:tracking-[-0.02em]">Ajouter un aliment</h2>
          <p className="text-[14px] text-muted">
            {getMeal(meal).label} · {isSameDay(day, new Date()) ? 'Aujourd’hui' : formatLongDate(day)}
          </p>
        </div>
        <Link to="/nutrition" className={buttonClass('secondary', 'sm', 'max-md:hidden')}>
          <ArrowLeft className="size-3.5" aria-hidden />
          Retour au journal
        </Link>
      </div>

      <SearchModeTabs value={mode} onChange={setMode} />

      <div className="mt-5">
        {mode === 'search' && <FoodSearchPanel onSelect={setSelected} onCreate={() => setCustomForm('new')} />}
        {mode === 'barcode' && <BarcodePanel onFound={setSelected} />}
        {mode === 'manual' && <ManualFoodForm date={date} initialMeal={meal} onAdded={confirm} />}
        {mode !== 'search' && mode !== 'manual' && mode !== 'barcode' && <UnavailableModePanel mode={mode} onUseSearch={() => setMode('search')} />}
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
        onEdit={(food) => {
          setSelected(null);
          setCustomForm(food);
        }}
        onDelete={(food) => {
          setSelected(null);
          setToDelete(food);
        }}
      />
      <CustomFoodDialog
        open={customForm !== null}
        food={customForm === 'new' ? null : customForm}
        onClose={() => setCustomForm(null)}
        onSaved={(food, created) => {
          setCustomForm(null);
          if (created) {
            setMode('search');
            setToast(`« ${food.name} » ajouté à votre catalogue`);
          } else {
            // Back to the food sheet with the updated values
            setSelected(food);
            setToast(`« ${food.name} » mis à jour`);
          }
        }}
      />
      <NutritionConfirmDialog
        open={toDelete !== null}
        title="Supprimer cet aliment ?"
        message={`« ${toDelete?.name ?? ''} » sera retiré de votre catalogue personnel. Les repas déjà enregistrés avec cet aliment sont conservés.`}
        onCancel={() => setToDelete(null)}
        onConfirm={async () => {
          if (toDelete) await deleteCustomFood(toDelete.id);
          setToast(`« ${toDelete?.name ?? ''} » supprimé du catalogue`);
          setToDelete(null);
        }}
      />
      <UndoToast message={toast} onDismiss={dismiss} durationMs={2500} />
    </>
  );
}
