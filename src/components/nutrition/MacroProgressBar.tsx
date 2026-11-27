import type { NutrientProgress } from '../../types/nutrition';
import { cn } from '../../utils/cn';
import { formatNumber } from '../../utils/format';

interface MacroProgressBarProps {
  label: string;
  unit: string;
  progress: NutrientProgress;
  className?: string;
}

/** Horizontal gauge: label, consumed / goal and % reached. Turns amber above the goal. */
export function MacroProgressBar({ label, unit, progress, className }: MacroProgressBarProps) {
  const { consumed, goal, ratio } = progress;
  const percent = goal ? Math.round(ratio * 100) : null;
  const over = percent !== null && percent > 100;

  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <p className="text-[13px] font-medium">{label}</p>
        <p className={cn('text-[12px] font-semibold tabular-nums', over ? 'text-amber-600' : 'text-accent')}>
          {percent !== null ? `${percent} %` : '—'}
        </p>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-white/[0.07]"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(consumed)}
        aria-valuemin={0}
        aria-valuemax={goal ?? undefined}
      >
        <div
          className={cn('h-full rounded-full transition-[width] duration-500 ease-apple', over ? 'bg-amber-500' : 'bg-accent')}
          style={{ width: `${Math.min(ratio, 1) * 100}%` }}
        />
      </div>
      <p className="mt-1.5 text-[12px] tabular-nums text-muted">
        <span className="font-semibold text-fg">{formatNumber(consumed, 0)}</span> / {goal !== null ? formatNumber(goal, 0) : '—'} {unit}
      </p>
    </div>
  );
}
