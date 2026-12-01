import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IconTile } from '../../../components/ui/IconTile';
import { getBoxingType, INTENSITY_LEVELS, intensityLabel } from '../../../data/boxingTypes';
import type { TypeShare } from '../../../domain/boxing/stats';
import type { BoxingIntensity, BoxingSession } from '../../../types/boxing';
import { cn } from '../../../utils/cn';
import { formatShortDate, formatWeekdayShort, parseISODate } from '../../../utils/date';
import { formatDuration, formatNumber } from '../../../utils/format';

/** Five dots, the first `value` lit. */
export function IntensityDots({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)} role="img" aria-label={`Intensité ${value} sur 5 : ${intensityLabel(value)}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={cn('size-1.5 rounded-full', i <= value ? 'bg-accent' : 'bg-white/15')} />
      ))}
    </span>
  );
}

/** Session in a list: icon, type, date, duration, intensity. */
export function SessionRow({ session, showDate = true }: { session: BoxingSession; showDate?: boolean }) {
  const type = getBoxingType(session.type);
  const date = parseISODate(session.date);
  return (
    <Link
      to={`/boxe/seances/${session.id}`}
      className="group flex items-center gap-3.5 rounded-2xl px-3 py-3 transition-colors hover:bg-white/[0.04]"
    >
      <IconTile icon={type.icon} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">{type.label}</p>
        <p className="flex items-center gap-2 truncate text-[13px] text-subtle">
          {showDate && (
            <span>
              {formatWeekdayShort(date)} {formatShortDate(date)}
            </span>
          )}
          {showDate && <span aria-hidden>·</span>}
          <span>{formatDuration(session.durationMinutes)}</span>
          <span aria-hidden>·</span>
          <IntensityDots value={session.intensity} />
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** Quick 1–5 picker with labels. */
export function IntensityPicker({ value, onChange }: { value: BoxingIntensity; onChange: (v: BoxingIntensity) => void }) {
  return (
    <div role="radiogroup" aria-label="Intensité ressentie" className="grid grid-cols-5 gap-1.5 sm:gap-2">
      {INTENSITY_LEVELS.map((level) => {
        const active = level.value === value;
        return (
          <button
            key={level.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(level.value)}
            className={cn(
              'flex min-h-[72px] flex-col items-center justify-center gap-0.5 rounded-2xl border px-0.5 py-2 transition-[background-color,border-color,color,transform] duration-200 ease-apple active:scale-95',
              active ? 'border-accent/50 bg-accent-soft text-fg' : 'border-hairline bg-surface text-muted hover:text-fg',
            )}
          >
            <span className={cn('text-[18px] font-semibold tabular-nums', active && 'text-accent')}>{level.value}</span>
            <span className="text-center text-[11px] font-medium leading-tight tracking-[-0.02em]">{level.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Horizontal bars: share of time per session type. */
export function TypeDistribution({ shares }: { shares: TypeShare[] }) {
  if (!shares.length) return <p className="py-6 text-center text-[14px] text-subtle">Aucune séance sur cette période.</p>;
  return (
    <div className="flex flex-col gap-3.5">
      {shares.map((s) => {
        const type = getBoxingType(s.type);
        return (
          <div key={s.type}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
              <span className="flex min-w-0 items-center gap-2 font-medium">
                <type.icon className="size-3.5 shrink-0 text-muted" aria-hidden />
                <span className="truncate">{type.label}</span>
              </span>
              <span className="shrink-0 tabular-nums text-muted">
                {s.count} · {formatDuration(s.minutes)} · {formatNumber(s.share * 100, 0)} %
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-accent transition-[width] duration-500 ease-apple" style={{ width: `${s.share * 100}%` }} />
            </div>
          </div>
        );
      })}
      <p className="text-[12px] text-subtle">Part du temps total d’entraînement.</p>
    </div>
  );
}
