import { ChevronRight, Plus } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { IconTile } from '../../../components/ui/IconTile';
import { getMeal } from '../../../data/meals';
import { sumTotals } from '../../../domain/nutrition';
import type { MealType, NutritionEntry } from '../../../types/nutrition';
import { formatNumber } from '../../../utils/format';

interface MealSectionProps {
  meal: MealType;
  entries: NutritionEntry[];
  onAdd: () => void;
  onEdit: (entry: NutritionEntry) => void;
}

/** One meal of the journal: total, foods, quick add. */
export function MealSection({ meal, entries, onAdd, onEdit }: MealSectionProps) {
  const { label, icon } = getMeal(meal);
  const totals = sumTotals(entries);

  return (
    <Card className="p-0 sm:p-0">
      <div className="flex items-center gap-3.5 px-4 py-4 sm:px-5">
        <IconTile icon={icon} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-semibold">{label}</h3>
          <p className="truncate text-[12px] tabular-nums text-subtle">
            {entries.length
              ? `G ${formatNumber(totals.carbs, 0)} g · P ${formatNumber(totals.protein, 0)} g · L ${formatNumber(totals.fat, 0)} g`
              : 'Aucun aliment'}
          </p>
        </div>
        <p className="shrink-0 text-[15px] font-semibold tabular-nums">
          {formatNumber(totals.calories, 0)} <span className="text-[12px] font-normal text-subtle">kcal</span>
        </p>
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Ajouter un aliment au ${label.toLowerCase()}`}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-canvas transition-transform duration-200 hover:opacity-90 active:scale-90"
        >
          <Plus className="size-4.5" strokeWidth={2.5} />
        </button>
      </div>

      {entries.length > 0 && (
        <ul className="border-t border-hairline">
          {entries.map((entry) => (
            <li key={entry.id} className="border-b border-hairline last:border-b-0">
              <button
                type="button"
                onClick={() => onEdit(entry)}
                className="group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.03] sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px]">{entry.label}</p>
                  <p className="text-[12px] tabular-nums text-subtle">{formatNumber(entry.grams, 0)} g</p>
                </div>
                <p className="shrink-0 text-[14px] tabular-nums text-muted">{formatNumber(entry.calories, 0)} kcal</p>
                <ChevronRight className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
