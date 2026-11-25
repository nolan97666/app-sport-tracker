import { Target } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { ProgressRing } from '../../../components/ui/ProgressRing';
import { MACRO_LABELS } from '../../../data/meals';
import type { NutritionGoals, NutritionTotals } from '../../../types/nutrition';
import { formatNumber } from '../../../utils/format';

interface CalorieSummaryProps {
  totals: NutritionTotals;
  goals: NutritionGoals | null;
  onEditGoals: () => void;
}

/** Day overview: eaten / remaining / goal, and the three macro bars. */
export function CalorieSummary({ totals, goals, onEditGoals }: CalorieSummaryProps) {
  const goal = goals?.calories ?? null;
  const remaining = goal !== null ? goal - totals.calories : null;
  const over = remaining !== null && remaining < 0;

  return (
    <Card className="p-5 sm:p-7">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6">
        <Figure label="Mangé" value={formatNumber(totals.calories, 0)} />

        <ProgressRing
          ratio={goal ? totals.calories / goal : 0}
          size={168}
          stroke={12}
          label={goal ? `${Math.round((totals.calories / goal) * 100)} % de l’objectif calorique` : 'Objectif calorique non défini'}
        >
          {remaining !== null ? (
            <>
              <span className="text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                {formatNumber(Math.abs(remaining), 0)}
              </span>
              <span className="mt-1.5 text-[12px] font-medium text-muted">{over ? 'kcal au-delà' : 'kcal restantes'}</span>
            </>
          ) : (
            <>
              <span className="text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                {formatNumber(totals.calories, 0)}
              </span>
              <span className="mt-1.5 text-[12px] font-medium text-muted">kcal</span>
            </>
          )}
        </ProgressRing>

        <Figure label="Objectif" value={goal !== null ? formatNumber(goal, 0) : '—'} />
      </div>

      {!goals && (
        <div className="mt-5 flex flex-col items-center gap-2 text-center">
          <p className="text-[13px] text-subtle">Définissez vos objectifs quotidiens pour suivre votre progression.</p>
          <Button size="sm" variant="accent" onClick={onEditGoals}>
            <Target className="size-3.5" aria-hidden />
            Définir mes objectifs
          </Button>
        </div>
      )}

      <div className="mt-7 grid grid-cols-3 gap-4 border-t border-hairline pt-5 sm:gap-8">
        {(['carbs', 'protein', 'fat'] as const).map((key) => (
          <MacroBar key={key} label={MACRO_LABELS[key].label} value={totals[key]} goal={goals?.[key] ?? null} />
        ))}
      </div>
    </Card>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="text-[22px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[26px]">{value}</p>
      <p className="text-[12px] font-medium text-muted">{label}</p>
    </div>
  );
}

function MacroBar({ label, value, goal }: { label: string; value: number; goal: number | null }) {
  const ratio = goal ? Math.min(value / goal, 1) : 0;
  return (
    <div className="text-center">
      <p className="text-[13px] font-medium">{label}</p>
      <div
        className="mx-auto my-2 h-1.5 max-w-36 overflow-hidden rounded-full bg-white/[0.07]"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(value)}
        aria-valuemax={goal ?? undefined}
      >
        <div className="h-full rounded-full bg-accent transition-[width] duration-500 ease-apple" style={{ width: `${ratio * 100}%` }} />
      </div>
      <p className="text-[12px] tabular-nums text-muted">
        {formatNumber(value, 0)} / {goal !== null ? formatNumber(goal, 0) : '—'} g
      </p>
    </div>
  );
}
