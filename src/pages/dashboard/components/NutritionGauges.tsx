import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui/Card';
import { ProgressRing } from '../../../components/ui/ProgressRing';
import { useDailyNutrition } from '../../../hooks/data/useActivityData';
import type { MacroKey } from '../../../types/nutrition';
import { MACRO_TONES } from '../../../theme/palette';
import { formatNumber } from '../../../utils/format';

const MACROS: ReadonlyArray<{ key: MacroKey; label: string; unit: string }> = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protéines', unit: 'g' },
  { key: 'carbs', label: 'Glucides', unit: 'g' },
  { key: 'fat', label: 'Lipides', unit: 'g' },
];

/**
 * Four daily gauges, computed from the food journal of the Nutrition module.
 */
export function NutritionGauges({ date }: { date: string }) {
  const data = useDailyNutrition(date);
  if (!data) return null;
  const { summary, entryCount } = data;

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {MACROS.map(({ key, label, unit }) => {
          // Same computation as the Nutrition journal (remaining = goal − eaten)
          const { consumed, goal, ratio, remaining } = summary.progress[key];
          return (
            <Card key={key} className="flex flex-col items-center gap-3 p-4 text-center sm:p-5">
              <ProgressRing ratio={ratio} size={96} stroke={8} tone={MACRO_TONES[key]} label={`${label} : ${goal ? `${Math.round(ratio * 100)} %` : 'objectif non défini'}`}>
                <span className="text-[17px] font-semibold tabular-nums">{goal ? `${Math.round(ratio * 100)}%` : '—'}</span>
              </ProgressRing>
              <div>
                <p className="flex items-center justify-center gap-1.5 text-[13px] text-muted">
                  <span className="size-1.5 rounded-full" style={{ background: MACRO_TONES[key].solid }} aria-hidden />
                  {label}
                </p>
                <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
                  {formatNumber(consumed, 0)}
                  <span className="font-normal text-subtle">
                    {' '}
                    / {goal ? formatNumber(goal, 0) : '—'} {unit}
                  </span>
                </p>
                <p className="mt-0.5 text-[12px] text-subtle">
                  {goal === null
                    ? 'Objectif non défini'
                    : remaining !== null && remaining > 0
                      ? `${formatNumber(remaining, 0)} ${unit} restants`
                      : 'Objectif atteint'}
                </p>
              </div>
            </Card>
          );
        })}
      </div>
      <p className="mt-3 text-[12px] text-subtle">
        {entryCount === 0 ? 'Aucun aliment enregistré pour ce jour. ' : ''}
        <Link to={`/nutrition?date=${date}`} className="font-medium text-accent underline-offset-2 hover:underline">
          {entryCount === 0 ? 'Ajouter un aliment' : 'Ouvrir le journal alimentaire'}
        </Link>
      </p>
    </div>
  );
}
