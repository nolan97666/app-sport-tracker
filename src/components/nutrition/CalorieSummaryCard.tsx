import { Flame, Pencil, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MACRO_LABELS } from '../../data/meals';
import type { DaySummary } from '../../types/nutrition';
import { formatNumber } from '../../utils/format';
import { buttonClass } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressRing } from '../ui/ProgressRing';
import { MacroProgressBar } from './MacroProgressBar';

interface CalorieSummaryCardProps {
  summary: DaySummary;
  onEditBurned: () => void;
}

/**
 * Day overview: eaten · ring with remaining · burned, then the three macro gauges.
 * Remaining = goal − eaten. Calories burned are shown apart and never added to the goal.
 */
export function CalorieSummaryCard({ summary, onEditBurned }: CalorieSummaryCardProps) {
  const { totals, burned, remaining, progress } = summary;
  const goal = summary.goals?.calories ?? null;
  const over = remaining !== null && remaining < 0;

  return (
    <Card className="p-5 sm:p-7">
      <div className="grid grid-cols-2 items-center gap-x-2 gap-y-4 sm:grid-cols-[1fr_auto_1fr] sm:gap-8">
        <Figure label="Consommées" value={formatNumber(totals.calories, 0)} />

        <div className="order-first col-span-2 justify-self-center sm:order-none sm:col-span-1">
        <ProgressRing
          ratio={progress.calories.ratio}
          size={176}
          stroke={13}
          label={
            goal !== null
              ? `${formatNumber(totals.calories, 0)} kcal consommées sur un objectif de ${formatNumber(goal, 0)} kcal`
              : 'Objectif calorique non défini'
          }
        >
          <span className="text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
            {remaining !== null ? formatNumber(Math.abs(remaining), 0) : formatNumber(totals.calories, 0)}
          </span>
          <span className="mt-1.5 text-[12px] font-medium text-muted">
            {remaining === null ? 'kcal' : over ? 'kcal en trop' : 'kcal restantes'}
          </span>
        </ProgressRing>
        </div>

        <button
          type="button"
          onClick={onEditBurned}
          className="group rounded-2xl py-2 text-center transition-colors hover:bg-white/[0.04]"
          aria-label={`Calories dépensées : ${formatNumber(burned, 0)} kcal. Voir le détail`}
        >
          <p className="flex items-center justify-center gap-1 text-[22px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[26px]">
            {formatNumber(burned, 0)}
          </p>
          <p className="flex items-center justify-center gap-1 text-[12px] font-medium text-muted">
            <Flame className="size-3 text-accent" aria-hidden />
            Dépensées
            <Pencil className="size-3 transition-opacity desk:opacity-0 desk:group-hover:opacity-100" aria-hidden />
          </p>
        </button>
      </div>

      {goal === null ? (
        <div className="mt-5 flex flex-col items-center gap-2 text-center">
          <p className="text-[13px] text-muted">Définissez vos objectifs quotidiens pour suivre votre progression.</p>
          <Link to="/nutrition/objectifs" className={buttonClass('accent', 'sm')}>
            <Target className="size-3.5" aria-hidden />
            Définir mes objectifs
          </Link>
        </div>
      ) : (
        <p className="mt-4 text-center text-[12px] text-subtle tabular-nums">
          Objectif {formatNumber(goal, 0)} kcal · restantes = objectif − consommées
          {burned > 0 && (
            <span className="block">Les {formatNumber(burned, 0)} kcal dépensées (estimation) sont indiquées à titre d’information.</span>
          )}
        </p>
      )}

      <div className="mt-6 grid gap-5 border-t border-hairline pt-6 sm:grid-cols-3 sm:gap-8">
        {(['protein', 'carbs', 'fat'] as const).map((key) => (
          <MacroProgressBar key={key} label={MACRO_LABELS[key].label} unit="g" progress={progress[key]} />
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
