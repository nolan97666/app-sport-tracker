import { Clock, Heart, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getFoodById } from '../../../data/foods';
import { MEALS, mealForTime } from '../../../data/meals';
import { RECIPE_CATEGORIES } from '../../../data/recipes';
import { UNIT_LABELS } from '../../../domain/nutrition';
import { saveFoodEntries, saveFoodEntry } from '../../../services/nutritionService';
import type { MealType } from '../../../types/nutrition';
import type { RecipeDetail } from '../../../types/recipe';
import { cn } from '../../../utils/cn';
import { formatNumber, parseDecimal } from '../../../utils/format';
import { Button } from '../../ui/Button';
import { Field, NumberInput } from '../../ui/Field';
import { SegmentedControl } from '../../ui/SegmentedControl';
import { NutritionPreview } from '../FoodAmountFields';
import { NutritionDialog } from '../NutritionDialog';
import { RecipeIllustration } from './RecipeCard';

type AddMode = 'portion' | 'ingredients';
const MEAL_OPTIONS = MEALS.map((m) => ({ value: m.id, label: m.id === 'snack' ? 'Collation' : m.label }));

interface RecipeDetailDialogProps {
  recipe: RecipeDetail | null;
  favorite: boolean;
  onToggleFavorite: () => void;
  /** Day the recipe is added to. */
  date: string;
  dateLabel: string;
  onClose: () => void;
  onAdded: (recipe: RecipeDetail, meal: MealType) => void;
}

/** Recipe sheet: ingredients, nutrition per serving, steps, favorite and "add to journal". */
export function RecipeDetailDialog({ recipe, favorite, onToggleFavorite, date, dateLabel, onClose, onAdded }: RecipeDetailDialogProps) {
  const [servings, setServings] = useState('1');
  const [meal, setMeal] = useState<MealType>(mealForTime());
  const [mode, setMode] = useState<AddMode>('portion');

  useEffect(() => {
    if (!recipe) return;
    setServings('1');
    setMode('portion');
    const suggested = recipe.categories.find((c): c is MealType => MEALS.some((m) => m.id === c));
    setMeal(suggested ?? mealForTime());
  }, [recipe]);

  if (!recipe) return null;

  const count = parseDecimal(servings);
  const valid = count !== null && count > 0 && count <= 20;
  const factor = valid ? count : 0;
  const total = valid
    ? {
        calories: Math.round(recipe.perServing.calories * factor),
        protein: Math.round(recipe.perServing.protein * factor * 10) / 10,
        carbs: Math.round(recipe.perServing.carbs * factor * 10) / 10,
        fat: Math.round(recipe.perServing.fat * factor * 10) / 10,
      }
    : null;

  const add = async () => {
    if (!valid) return;
    if (mode === 'portion') {
      const per100 = (v: number) => Math.round(((v * 100) / recipe.servingGrams) * 100) / 100;
      await saveFoodEntry(null, {
        date,
        meal,
        label: recipe.name,
        source: 'recipe',
        grams: recipe.servingGrams * factor,
        quantity: factor,
        unit: 'portion',
        unitGrams: recipe.servingGrams,
        per100g: {
          calories: per100(recipe.perServing.calories),
          protein: per100(recipe.perServing.protein),
          carbs: per100(recipe.perServing.carbs),
          fat: per100(recipe.perServing.fat),
        },
      });
    } else {
      // One line per ingredient, scaled from the recipe yield to the chosen servings
      const scale = factor / recipe.servings;
      await saveFoodEntries(
        recipe.resolved.flatMap((ing) => {
          const food = getFoodById(ing.foodId);
          if (!food) return [];
          const grams = ing.grams * scale;
          const isWeight = ing.unit === 'g' || ing.unit === 'ml';
          return [
            {
              date,
              meal,
              label: food.name,
              brand: food.brand,
              foodId: food.id,
              source: 'recipe' as const,
              per100g: food.per100g,
              grams,
              quantity: isWeight ? grams : ing.quantity * scale,
              unit: ing.unit,
              unitGrams: isWeight ? undefined : ing.grams / ing.quantity,
            },
          ];
        }),
      );
    }
    onAdded(recipe, meal);
  };

  const categoryLabels = recipe.categories.map((c) => RECIPE_CATEGORIES.find((rc) => rc.id === c)?.label).filter(Boolean);

  return (
    <NutritionDialog
      open
      onClose={onClose}
      title={recipe.name}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onToggleFavorite} className="mr-auto">
            <Heart className={cn('size-4', favorite && 'fill-accent-3 text-accent-3')} aria-hidden />
            {favorite ? 'Favori' : 'Ajouter aux favoris'}
          </Button>
          <Button variant="accent" onClick={add} disabled={!valid}>
            Ajouter au journal
          </Button>
        </>
      }
    >
      <div className="grid gap-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="flex flex-col gap-4">
          <RecipeIllustration recipe={recipe} className="h-44 rounded-2xl sm:h-52" emojiClass="text-7xl" />
          <p className="text-[14px] leading-relaxed text-muted">{recipe.description}</p>
          <div className="flex flex-wrap gap-1.5 text-[12px]">
            <span className="flex items-center gap-1 rounded-full bg-white/[0.05] px-2.5 py-1 text-muted">
              <Clock className="size-3" aria-hidden /> {recipe.prepMinutes} min
            </span>
            <span className="flex items-center gap-1 rounded-full bg-white/[0.05] px-2.5 py-1 text-muted">
              <Users className="size-3" aria-hidden /> {recipe.servings} portion{recipe.servings > 1 ? 's' : ''}
            </span>
            {categoryLabels.map((label) => (
              <span key={label} className="rounded-full bg-accent-soft px-2.5 py-1 font-medium text-accent">
                {label}
              </span>
            ))}
          </div>
          <NutritionPreview title={`Par portion (${formatNumber(recipe.servingGrams, 0)} g)`} values={recipe.perServing} />
        </div>

        <div className="flex flex-col gap-6">
          <section>
            <h3 className="mb-2 text-[15px] font-semibold">Ingrédients</h3>
            <ul className="divide-y divide-hairline rounded-2xl border border-hairline">
              {recipe.resolved.map((ing) => (
                <li key={ing.foodId} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[14px]">
                  <span className="min-w-0 truncate">{ing.name}</span>
                  <span className="shrink-0 text-right tabular-nums text-muted">
                    {ing.unit === 'g' || ing.unit === 'ml'
                      ? `${formatNumber(ing.quantity, 0)} ${ing.unit}`
                      : `${formatNumber(ing.quantity, 1)} ${UNIT_LABELS[ing.unit]}${ing.quantity > 1 ? 's' : ''} · ${formatNumber(ing.grams, 0)} g`}
                    <span className="ml-2 text-subtle">{formatNumber(ing.nutrition.calories, 0)} kcal</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-2 text-[15px] font-semibold">Préparation</h3>
            <ol className="flex flex-col gap-2.5">
              {recipe.steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-[14px] leading-relaxed">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[12px] font-semibold text-accent">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl border border-hairline bg-surface-raised p-4">
            <h3 className="text-[15px] font-semibold">Ajouter au journal</h3>
            <p className="mb-4 text-[12px] text-muted">{dateLabel}</p>
            <div className="flex flex-col gap-4">
              <SegmentedControl<MealType> label="Repas" options={MEAL_OPTIONS} value={meal} onChange={setMeal} className="self-start" />
              <div className="flex flex-wrap items-end gap-4">
                <Field label="Portions" className="w-28">
                  <NumberInput value={servings} onChange={setServings} placeholder="1" />
                </Field>
                <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-muted">Ajouter en</span>
                <SegmentedControl<AddMode>
                  label="Format"
                  options={[
                    { value: 'portion', label: 'Une ligne' },
                    { value: 'ingredients', label: 'Par ingrédient' },
                  ]}
                  value={mode}
                  onChange={setMode}
                />
                </div>
              </div>
              <p className="text-[12px] tabular-nums text-muted">
                {total
                  ? `Total ajouté : ${formatNumber(total.calories, 0)} kcal · P ${formatNumber(total.protein, 0)} g · G ${formatNumber(total.carbs, 0)} g · L ${formatNumber(total.fat, 0)} g`
                  : 'Indiquez un nombre de portions entre 0 et 20.'}
              </p>
            </div>
          </section>
        </div>
      </div>
    </NutritionDialog>
  );
}
