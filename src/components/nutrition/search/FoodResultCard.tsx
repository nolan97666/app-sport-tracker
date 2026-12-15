import { Plus } from 'lucide-react';
import { computeIntake } from '../../../domain/nutrition';
import type { Food } from '../../../types/food';
import { formatNumber } from '../../../utils/format';
import { NutriScoreBadge, OffThumbnail } from '../off/OffBits';

interface FoodResultCardProps {
  food: Food;
  onSelect: (food: Food) => void;
}

/**
 * One search result: name, brand, reference portion, calories and add button.
 * Open Food Facts products also show their picture and Nutri-Score, with kcal for 100 g.
 */
export function FoodResultCard({ food, onSelect }: FoodResultCardProps) {
  const base = food.liquid ? 'ml' : 'g';
  const off = food.off;
  const shown = off ? food.per100g : computeIntake(food.per100g, food.portion.grams);
  const kcalMissing = off?.missing.includes('calories');
  return (
    <li className="flex items-center gap-3 glass rounded-2xl px-4 py-2.5 transition-colors hover:border-hairline-strong">
      {off && <OffThumbnail src={off.imageUrl} className="size-11" />}
      <button type="button" onClick={() => onSelect(food)} className="min-h-11 min-w-0 flex-1 text-left">
        <p className="flex items-center gap-2 text-[15px] font-medium">
          <span className="truncate">{food.name}</span>
          {food.isCustom && (
            <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
              Personnel
            </span>
          )}
          {off && <NutriScoreBadge grade={off.nutriscore} />}
        </p>
        <p className="truncate text-[12px] text-muted">
          {food.brand && <span className="font-medium text-fg/70">{food.brand} · </span>}
          {off ? (
            <>{off.quantityLabel ?? `Code ${off.barcode}`}</>
          ) : (
            <>
              {food.portion.label} ({formatNumber(food.portion.grams, 0)} {base})
              <span className="text-subtle"> · {formatNumber(food.per100g.calories, 0)} kcal/100 {base}</span>
            </>
          )}
        </p>
      </button>
      <p className="shrink-0 text-right text-[14px] font-semibold tabular-nums">
        {kcalMissing ? '—' : formatNumber(shown.calories, 0)}
        <span className="block text-[11px] font-normal text-subtle">{off ? `kcal/100 ${base}` : 'kcal'}</span>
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
