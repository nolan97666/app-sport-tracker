import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { formatNumber } from '../../utils/format';
import { cn } from '../../utils/cn';
import { Card } from './Card';

interface StatTileProps {
  label: string;
  value: string;
  unit?: string;
  /** Change in %, vs. the period named in `deltaLabel`. */
  delta?: number | null;
  deltaLabel?: string;
  className?: string;
}

/** A single headline figure with its optional change. */
export function StatTile({ label, value, unit, delta, deltaLabel, className }: StatTileProps) {
  const hasDelta = delta !== undefined && delta !== null && Number.isFinite(delta);
  const up = hasDelta && delta > 0;
  const Arrow = up ? ArrowUpRight : ArrowDownRight;

  return (
    <Card className={cn('flex min-w-0 flex-col gap-2 p-4 sm:gap-3 sm:p-5', className)}>
      <p className="text-[13px] text-muted">{label}</p>
      <p className="flex min-w-0 items-baseline gap-1 whitespace-nowrap">
        <span className="text-[25px] font-semibold leading-none tracking-[-0.025em] tabular-nums sm:text-[30px]">
          {value}
        </span>
        {unit && <span className="text-[13px] font-medium text-muted">{unit}</span>}
      </p>
      {delta !== undefined && (
        <p className="flex flex-col gap-0.5 text-[12px] text-subtle lg:flex-row lg:items-center lg:gap-1">
          {hasDelta ? (
            <>
              <span className={cn('inline-flex items-center gap-0.5 whitespace-nowrap font-medium', up ? 'text-accent' : 'text-muted')}>
                {delta !== 0 && <Arrow className="size-3.5" aria-hidden />}
                {delta > 0 ? '+' : delta < 0 ? '−' : ''}
                {formatNumber(Math.abs(delta), 0)} %
              </span>
              {deltaLabel}
            </>
          ) : (
            <span>Pas de comparaison</span>
          )}
        </p>
      )}
    </Card>
  );
}
