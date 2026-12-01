import { Plus } from 'lucide-react';
import { computeIntake } from '../../../domain/nutrition';
import type { Food } from '../../../types/food';
import { formatNumber } from '../../../utils/format';

interface FoodResultCardProps {
  food: Food;
  onSelect: (food: Food) => void;
}

/** One search result: name, brand, reference portion, calories and add button. */
export function FoodResultCard({ food, onSelect }: FoodResultCardProps) {
  const portion = computeIntake(food.per100g, food.portion.grams);
  return (
    <li className="flex items-center gap-3 glass rounded-2xl px-4 py-2.5 transition-colors hover:border-hairline-strong">
      <button type="button" onClick={() => onSelect(food)} className="min-h-11 min-w-0 flex-1 text-left">
        <p className="flex items-center gap-2 text-[15px] font-medium">
          <span className="truncate">{food.name}</span>
          {food.isCustom && (
            <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
              Personnel
            </span>
          )}
        </p>
        <p className="truncate text-[12px] text-muted">
          {food.brand && <span className="font-medium text-fg/70">{food.brand} · </span>}
          {food.portion.label} ({formatNumber(food.portion.grams, 0)} {food.liquid ? 'ml' : 'g'})
          <span className="text-subtle"> · {formatNumber(food.per100g.calories, 0)} kcal/100 {food.liquid ? 'ml' : 'g'}</span>
        </p>
      </button>
      <p className="shrink-0 text-right text-[14px] font-semibold tabular-nums">
        {formatNumber(portion.calories, 0)}
        <span className="block text-[11px] font-normal text-subtle">kcal</span>
      </p>
      <button
        type="button"
        onClick={() => onSelect(food)}
        aria-label={`Ajouter ${food.name}`}
        className="flex size-11 shrink-0 desk:size-9 items-center justify-center rounded-full bg-accent-soft text-accent transition-[background-color,transform] duration-200 hover:bg-accent hover:text-canvas active:scale-90"
      >
        <Plus className="size-4.5" strokeWidth={2.5} />
      </button>
    </li>
  );
}
