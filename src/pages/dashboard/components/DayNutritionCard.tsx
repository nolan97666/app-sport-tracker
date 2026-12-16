import { ChevronRight, Flame, Salad } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui/Card';
import { ProgressRing } from '../../../components/ui/ProgressRing';
import { MACRO_LABELS } from '../../../data/meals';
import { useDailyNutrition } from '../../../hooks/data/useActivityData';
import { MACRO_TONES } from '../../../theme/palette';
import { formatNumber } from '../../../utils/format';

/** Calories left and the three macros of the day (same summary as the food journal). */
export function DayNutritionCard({ date, ringSize = 116 }: { date: string; ringSize?: number }) {
  const data = useDailyNutrition(date);
  if (!data) return <div className="h-[196px]" />;
  const { summary } = data;
  const { remaining, totals, burned, progress } = summary;

  return (
    <Link to={`/nutrition?date=${date}`} aria-label="Nutrition du jour" className="group block rounded-card">
      <Card variant="hero" interactive className="flex flex-col gap-4">
        <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">
          <Salad className="size-4 text-accent" aria-hidden />
          Nutrition
          <ChevronRight className="ml-auto size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
        </p>
        <div className="flex items-center gap-5">
          <ProgressRing
            ratio={progress.calories.ratio}
            size={ringSize}
            stroke={10}
            label={`${formatNumber(totals.calories, 0)} kcal consommées`}
          >
            <span className="text-[26px] font-semibold leading-none tracking-[-0.035em] tabular-nums">
              {formatNumber(remaining === null ? totals.calories : Math.abs(remaining), 0)}
            </span>
            <span className="mt-1 text-[11px] text-muted">
              {remaining === null ? 'kcal' : remaining < 0 ? 'kcal en trop' : 'kcal restantes'}
            </span>
          </ProgressRing>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            {(['protein', 'carbs', 'fat'] as const).map((key) => {
              const { consumed, goal, ratio } = progress[key];
              const tone = MACRO_TONES[key];
              return (
                <div key={key}>
                  <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
                    <span className="flex items-center gap-1.5 text-muted">
                      <span className="size-1.5 rounded-full" style={{ background: tone.solid }} aria-hidden />
                      {MACRO_LABELS[key].label}
                    </span>
                    <span className="tabular-nums">
                      <span className="font-semibold">{formatNumber(consumed, 0)}</span>
                      <span className="text-subtle">{goal !== null ? ` / ${formatNumber(goal, 0)}` : ''} g</span>
                    </span>
                  </div>
                  <div className="track h-1.5 overflow-hidden rounded-full">
                    <div
                      className="h-full rounded-full transition-[width] duration-500 ease-apple"
                      style={{
                        width: `${Math.min(ratio, 1) * 100}%`,
                        backgroundImage: `linear-gradient(90deg, ${tone.from}, ${tone.to})`,
                        boxShadow: `0 0 10px -2px ${tone.to}`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <p className="flex items-center justify-between border-t border-hairline pt-3 text-[13px] text-muted">
          <span className="tabular-nums">{formatNumber(totals.calories, 0)} kcal consommées</span>
          {summary.goals ? (
            burned > 0 && (
              <span className="flex items-center gap-1 tabular-nums">
                <Flame className="size-3.5 text-glint-warm" aria-hidden />≈ {formatNumber(burned, 0)} dépensées
              </span>
            )
          ) : (
            <span>Objectif non défini</span>
          )}
        </p>
      </Card>
    </Link>
  );
}
