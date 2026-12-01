import { MEALS } from '../../data/meals';
import { UNIT_LABELS } from '../../domain/nutrition';
import type { FoodUnit, MealType, NutritionTotals } from '../../types/nutrition';
import { formatNumber } from '../../utils/format';
import { Field, NumberInput } from '../ui/Field';
import { SegmentedControl } from '../ui/SegmentedControl';

const MEAL_OPTIONS = MEALS.map((m) => ({ value: m.id, label: m.id === 'snack' ? 'Collation' : m.label }));

interface FoodAmountFieldsProps {
  quantity: string;
  onQuantityChange: (value: string) => void;
  unit: FoodUnit;
  units: readonly FoodUnit[];
  onUnitChange: (unit: FoodUnit) => void;
  /** Size of one portion / unit, shown as a hint. */
  unitHint?: string;
  meal: MealType;
  onMealChange: (meal: MealType) => void;
}

/** Quantity + unit + meal: shared by "add a food" and "edit an entry". */
export function FoodAmountFields({
  quantity,
  onQuantityChange,
  unit,
  units,
  onUnitChange,
  unitHint,
  meal,
  onMealChange,
}: FoodAmountFieldsProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Quantité" hint={unitHint}>
          <NumberInput value={quantity} onChange={onQuantityChange} suffix={UNIT_LABELS[unit]} placeholder="0" autoFocus={window.matchMedia('(pointer: fine)').matches} />
        </Field>
        <div className="flex flex-col gap-1.5 sm:pb-[1px]">
          <span className="text-[13px] font-medium text-muted">Unité</span>
          <SegmentedControl<FoodUnit>
            label="Unité"
            options={units.map((u) => ({ value: u, label: UNIT_LABELS[u] }))}
            value={unit}
            onChange={onUnitChange}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-muted">Repas</span>
        <SegmentedControl<MealType> label="Repas" options={MEAL_OPTIONS} value={meal} onChange={onMealChange} className="self-start" />
      </div>
    </div>
  );
}

/** Four-figure nutrition preview (kcal, protein, carbs, fat). */
export function NutritionPreview({ title, values }: { title: string; values: NutritionTotals | null }) {
  const items = [
    { key: 'calories', label: 'kcal', value: values?.calories, decimals: 0 },
    { key: 'protein', label: 'Protéines', value: values?.protein, decimals: 1 },
    { key: 'carbs', label: 'Glucides', value: values?.carbs, decimals: 1 },
    { key: 'fat', label: 'Lipides', value: values?.fat, decimals: 1 },
  ] as const;
  return (
    <div className="rounded-2xl border border-hairline bg-surface-raised px-4 py-3.5" aria-live="polite">
      <p className="mb-2 text-[12px] font-medium text-muted">{title}</p>
      <div className="grid grid-cols-4 gap-2 text-center">
        {items.map((item) => (
          <div key={item.key}>
            <p className={item.key === 'calories' ? 'text-[20px] font-semibold tabular-nums text-accent' : 'text-[18px] font-semibold tabular-nums'}>
              {item.value !== undefined ? formatNumber(item.value, item.decimals) : '—'}
            </p>
            <p className="text-[11px] text-subtle">{item.key === 'calories' ? 'kcal' : `${item.label} (g)`}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
