import { ACCENT_TONE, type Tone } from '../../theme/palette';
import type { NutrientProgress } from '../../types/nutrition';
import { cn } from '../../utils/cn';
import { formatNumber } from '../../utils/format';

interface MacroProgressBarProps {
  label: string;
  unit: string;
  progress: NutrientProgress;
  className?: string;
  /** Colours of the gauge (theme accent by default). */
  tone?: Tone;
}

/** Horizontal gauge: label, consumed / goal and % reached. Turns amber above the goal. */
export function MacroProgressBar({ label, unit, progress, className, tone = ACCENT_TONE }: MacroProgressBarProps) {
  const { consumed, goal, ratio } = progress;
  const percent = goal ? Math.round(ratio * 100) : null;
  const over = percent !== null && percent > 100;

  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[13px] font-medium">
          <span className="size-2 rounded-full" style={{ background: tone.solid, boxShadow: `0 0 8px ${tone.to}` }} aria-hidden />
          {label}
        </p>
        <p className={cn('text-[12px] font-semibold tabular-nums', over ? 'text-warning' : 'text-muted')}>
          {percent !== null ? `${percent} %` : '—'}
        </p>
      </div>
      <div
        className="track h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(consumed)}
        aria-valuemin={0}
        aria-valuemax={goal ?? undefined}
      >
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-apple"
          style={{
            width: `${Math.min(ratio, 1) * 100}%`,
            backgroundImage: over
              ? 'linear-gradient(90deg, var(--color-warning), var(--tone-glint-warm))'
              : `linear-gradient(90deg, ${tone.from}, ${tone.to})`,
            boxShadow: `0 0 10px -2px ${over ? 'var(--color-warning)' : tone.to}`,
          }}
        />
      </div>
      <p className="mt-1.5 text-[12px] tabular-nums text-muted">
        <span className="font-semibold text-fg">{formatNumber(consumed, 0)}</span> / {goal !== null ? formatNumber(goal, 0) : '—'} {unit}
      </p>
    </div>
  );
}
