import { ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { getMeal } from '../../data/meals';
import { describeQuantity, sumTotals } from '../../domain/nutrition';
import type { MealType, NutritionEntry } from '../../types/nutrition';
import { cn } from '../../utils/cn';
import { formatNumber } from '../../utils/format';
import { Card } from '../ui/Card';

interface MealCardProps {
  meal: MealType;
  entries: NutritionEntry[];
  /** Optional calorie target for this meal. */
  calorieGoal: number | null;
  expanded: boolean;
  onToggle: () => void;
  onAdd: () => void;
  onEdit: (entry: NutritionEntry) => void;
  onDelete: (entry: NutritionEntry) => void;
}

/** One meal of the journal. Click the header to open its foods. */
export function MealCard({ meal, entries, calorieGoal, expanded, onToggle, onAdd, onEdit, onDelete }: MealCardProps) {
  const { label, icon: Icon } = getMeal(meal);
  const totals = sumTotals(entries);
  const ratio = calorieGoal ? Math.min(totals.calories / calorieGoal, 1) : 0;
  const panelId = `meal-${meal}-foods`;

  return (
    <Card className="overflow-hidden p-0 sm:p-0">
      <div className="flex items-center gap-3 px-4 py-4 sm:px-5">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Icon className="size-5" strokeWidth={1.75} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="text-[16px] font-semibold">{label}</span>
              <ChevronDown
                className={cn('size-4 text-subtle transition-transform duration-300 ease-apple', expanded && 'rotate-180')}
                aria-hidden
              />
            </span>
            <span className="block truncate text-[13px] tabular-nums text-muted">
              <span className="font-semibold text-fg">{formatNumber(totals.calories, 0)}</span>
              {calorieGoal ? ` / ${formatNumber(calorieGoal, 0)} kcal` : ' kcal'}
              {entries.length > 0 && <span className="text-subtle"> · {entries.length} aliment{entries.length > 1 ? 's' : ''}</span>}
            </span>
            {calorieGoal !== null && (
              <span className="mt-2 block h-1 max-w-48 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden>
                <span className="block h-full rounded-full bg-accent transition-[width] duration-500 ease-apple" style={{ width: `${ratio * 100}%` }} />
              </span>
            )}
          </span>
        </button>
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Ajouter un aliment : ${label}`}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent desk:size-10 text-canvas shadow-sm transition-transform duration-200 hover:opacity-90 active:scale-90"
        >
          <Plus className="size-5" strokeWidth={2.5} />
        </button>
      </div>

      {expanded && (
        <div id={panelId} className="border-t border-hairline">
          {entries.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-5 py-6 text-center">
              <p className="text-[13px] text-muted">Aucun aliment pour ce repas.</p>
              <button type="button" onClick={onAdd} className="text-[13px] font-semibold text-accent hover:underline">
                Ajouter un aliment
              </button>
            </div>
          ) : (
            <>
              <ul>
                {entries.map((entry) => (
                  <li key={entry.id} className="flex items-center gap-2 border-b border-hairline px-4 py-3 last:border-b-0 sm:px-5">
                    <button type="button" onClick={() => onEdit(entry)} className="min-w-0 flex-1 text-left">
                      <p className="truncate text-[15px] font-medium">
                        {entry.label}
                        {entry.brand && <span className="font-normal text-subtle"> · {entry.brand}</span>}
                      </p>
                      <p className="truncate text-[12px] tabular-nums text-muted">
                        {describeQuantity(entry)}
                        <span className="text-subtle">
                          {' '}
                          · P {formatNumber(entry.protein, 1)} g · G {formatNumber(entry.carbs, 1)} g · L {formatNumber(entry.fat, 1)} g
                        </span>
                      </p>
                    </button>
                    <p className="shrink-0 text-[14px] font-semibold tabular-nums">
                      {formatNumber(entry.calories, 0)} <span className="text-[12px] font-normal text-subtle">kcal</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => onEdit(entry)}
                      aria-label={`Modifier ${entry.label}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-subtle desk:size-8 transition-colors hover:bg-white/[0.05] hover:text-fg"
                    >
                      <Pencil className="size-3.5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(entry)}
                      aria-label={`Supprimer ${entry.label}`}
                      className="flex size-11 shrink-0 items-center justify-center rounded-full text-subtle desk:size-8 transition-colors hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="border-t border-hairline bg-surface-raised px-4 py-2.5 text-[12px] tabular-nums text-muted sm:px-5">
                Total · P {formatNumber(totals.protein, 0)} g · G {formatNumber(totals.carbs, 0)} g · L {formatNumber(totals.fat, 0)} g
              </p>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
