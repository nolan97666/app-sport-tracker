import { Card } from '../../../components/ui/Card';
import { activitiesInRange, activityTotals, weekDays } from '../../../domain/activities/summary';
import { cn } from '../../../utils/cn';
import { parseISODate, WEEKDAY_INITIALS } from '../../../utils/date';
import { formatDuration } from '../../../utils/format';

/** Sessions, time and active days of the current week, with the minutes of each day. */
export function WeekCard({ all, today, className }: { all: Parameters<typeof activityTotals>[0]; today: string; className?: string }) {
  const days = weekDays(parseISODate(today));
  const week = activitiesInRange(all, { from: days[0]!, to: days[6]! });
  const totals = activityTotals(week);
  const minutes = days.map((day) => activityTotals(week.filter((a) => a.date === day)).minutes);
  const max = Math.max(...minutes, 1);

  return (
    <Card className={cn('flex items-end justify-between gap-6', className)}>
      <dl className="flex shrink-0 flex-col gap-3">
        {[
          { label: totals.count > 1 ? 'séances' : 'séance', value: String(totals.count) },
          { label: totals.activeDays > 1 ? 'jours actifs' : 'jour actif', value: String(totals.activeDays) },
          { label: 'au total', value: formatDuration(totals.minutes) },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-baseline gap-1.5">
            <dd className="text-[22px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{value}</dd>
            <dt className="text-[13px] text-subtle">{label}</dt>
          </div>
        ))}
      </dl>
      <div className="flex h-[96px] max-w-[220px] flex-1 items-end gap-2" role="img" aria-label="Minutes d’activité par jour">
        {minutes.map((value, index) => (
          <div key={days[index]} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <div
              className={cn('w-full max-w-4 rounded-full', value > 0 ? 'shadow-[0_0_12px_-2px_var(--tone-secondary)]' : 'track')}
              style={{
                height: value > 0 ? `${Math.max((value / max) * 100, 14)}%` : '6px',
                backgroundImage: value > 0 ? 'linear-gradient(180deg, var(--tone-tertiary), var(--tone-primary))' : undefined,
              }}
            />
            <span className={cn('text-[11px] font-medium', days[index] === today ? 'text-accent' : 'text-subtle')}>{WEEKDAY_INITIALS[index]}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
