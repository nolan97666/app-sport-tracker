import { ChevronRight, CircleUserRound, Flame, Play } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ActivityList } from '../../components/activities/ActivityList';
import { WeekStrip } from '../../components/calendar/WeekStrip';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { MACRO_LABELS } from '../../data/meals';
import { activitiesInRange, activityTotals, weekDays } from '../../domain/activities/summary';
import { useDailyNutrition } from '../../hooks/data/useActivityData';
import { useDayActivities } from '../../hooks/data/useDayActivities';
import { useInProgressWorkout } from '../../hooks/data/useStrengthData';
import { useFirstName } from '../../hooks/useFirstName';
import { getNavItem } from '../../navigation/navItems';
import { cn } from '../../utils/cn';
import { formatLongDate, getGreeting, parseISODate, todayISO, WEEKDAY_INITIALS } from '../../utils/date';
import { formatDuration, formatNumber } from '../../utils/format';
import { useModulePreviews } from './useModulePreviews';

export interface DashboardViewProps {
  /** Selected ISO day. */
  selected: string;
  onSelect: (iso: string) => void;
}

/** Phone home: what matters today first, then the week, then everything else. */
export function MobileDashboard({ selected, onSelect }: DashboardViewProps) {
  const now = new Date();
  const today = todayISO();
  const [firstName] = useFirstName();
  const workout = useInProgressWorkout();
  const { byDate } = useDayActivities();
  const previews = useModulePreviews();

  const activeDays = useMemo(() => new Set(byDate.keys()), [byDate]);
  const all = useMemo(() => [...byDate.values()].flat().sort((a, b) => b.date.localeCompare(a.date)), [byDate]);
  const dayActivities = byDate.get(selected) ?? [];
  const recent = all.filter((a) => a.date !== selected && a.date <= today).slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <PageHeader
          eyebrow={formatLongDate(now)}
          title={firstName ? `${getGreeting(now)}, ${firstName}` : getGreeting(now)}
          actions={
            <Link to="/profil" aria-label="Profil" className="glass flex size-11 items-center justify-center rounded-full">
              <CircleUserRound className="size-6 text-muted" strokeWidth={1.75} aria-hidden />
            </Link>
          }
        />
        {workout && (
          <Link
            to={`/musculation/seances/${workout.id}/edition`}
            className="flex min-h-14 items-center gap-3 rounded-card border border-accent/25 bg-accent-soft px-4 py-2"
          >
            <Play className="size-5 shrink-0 fill-accent text-accent" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-[16px] font-medium">Reprendre · {workout.name}</span>
            <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
          </Link>
        )}
        <WeekStrip selected={selected} onSelect={onSelect} activeDays={activeDays} />
        <NutritionCard date={selected} />
      </div>

      <Section title={selected === today ? 'Aujourd’hui' : formatLongDate(parseISODate(selected))} to="/activites" linkLabel="Calendrier">
        {dayActivities.length > 0 ? (
          <ActivityList activities={dayActivities} />
        ) : (
          <p className="px-1 text-[15px] text-subtle">Aucune activité enregistrée.</p>
        )}
      </Section>

      <Section title="Cette semaine" to="/activites?vue=stats" linkLabel="Statistiques">
        <WeekCard all={all} today={today} />
      </Section>

      <Section title="Modules">
        <div className="grid grid-cols-2 gap-2.5">
          {previews.map((preview) => {
            const { label, path, icon: Icon } = getNavItem(preview.sectionId);
            return (
              <Link key={preview.sectionId} to={path} className="glass flex min-w-0 flex-col gap-2.5 rounded-card p-3.5">
                <span className="flex items-center gap-2 text-[14px] font-medium text-muted">
                  <Icon className="size-[18px] shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
                  <span className="truncate">{label}</span>
                </span>
                <span className="truncate text-[22px] font-semibold leading-none tracking-[-0.02em] tabular-nums">
                  {preview.value} <span className="text-[13px] font-medium tracking-normal text-subtle">{preview.unit}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </Section>

      {recent.length > 0 && (
        <Section title="Activités récentes">
          <ActivityList activities={recent} showDate />
        </Section>
      )}
    </div>
  );
}

function Section({ title, to, linkLabel, children }: { title: string; to?: string; linkLabel?: string; children: ReactNode }) {
  return (
    <section>
      <div className="mb-1 flex min-h-11 items-center justify-between gap-3 px-1">
        <h2 className="truncate text-[20px] font-semibold tracking-[-0.02em]">{title}</h2>
        {to && (
          <Link to={to} className="-mr-1 flex min-h-11 shrink-0 items-center gap-0.5 pl-3 text-[15px] text-muted">
            {linkLabel}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/** Calories left and the three macros of the day (same summary as the food journal). */
function NutritionCard({ date }: { date: string }) {
  const data = useDailyNutrition(date);
  if (!data) return <div className="h-[168px]" />;
  const { summary } = data;
  const { remaining, totals, burned, progress } = summary;

  return (
    <Link to={`/nutrition?date=${date}`} aria-label="Nutrition du jour" className="block">
      <Card className="flex flex-col gap-3.5">
        <div className="flex items-center gap-5">
          <ProgressRing
            ratio={progress.calories.ratio}
            size={116}
            stroke={10}
            label={`${formatNumber(totals.calories, 0)} kcal consommées`}
          >
            <span className="text-[25px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
              {formatNumber(remaining === null ? totals.calories : Math.abs(remaining), 0)}
            </span>
            <span className="mt-1 text-[11px] text-muted">
              {remaining === null ? 'kcal' : remaining < 0 ? 'kcal en trop' : 'kcal restantes'}
            </span>
          </ProgressRing>
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            {(['protein', 'carbs', 'fat'] as const).map((key) => {
              const { consumed, goal, ratio } = progress[key];
              return (
                <div key={key}>
                  <div className="mb-1 flex items-baseline justify-between text-[13px]">
                    <span className="text-muted">{MACRO_LABELS[key].label}</span>
                    <span className="tabular-nums">
                      <span className="font-semibold">{formatNumber(consumed, 0)}</span>
                      <span className="text-subtle">{goal !== null ? ` / ${formatNumber(goal, 0)}` : ''} g</span>
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-accent transition-[width] duration-500 ease-apple"
                      style={{ width: `${Math.min(ratio, 1) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <p className="flex items-center justify-between border-t border-hairline pt-3 text-[13px] text-muted">
          <span className="tabular-nums">
            {formatNumber(totals.calories, 0)} kcal consommées
          </span>
          {summary.goals ? (
            burned > 0 && (
              <span className="flex items-center gap-1 tabular-nums">
                <Flame className="size-3.5 text-accent" aria-hidden />≈ {formatNumber(burned, 0)} dépensées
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

/** Sessions, time and active days of the current week, with the minutes of each day. */
function WeekCard({ all, today }: { all: Parameters<typeof activityTotals>[0]; today: string }) {
  const days = weekDays(parseISODate(today));
  const week = activitiesInRange(all, { from: days[0]!, to: days[6]! });
  const totals = activityTotals(week);
  const minutes = days.map((day) => activityTotals(week.filter((a) => a.date === day)).minutes);
  const max = Math.max(...minutes, 1);

  return (
    <Card className="flex items-end justify-between gap-6">
      <dl className="flex shrink-0 flex-col gap-2.5">
        {[
          { label: totals.count > 1 ? 'séances' : 'séance', value: String(totals.count) },
          { label: totals.activeDays > 1 ? 'jours actifs' : 'jour actif', value: String(totals.activeDays) },
          { label: 'au total', value: formatDuration(totals.minutes) },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-baseline gap-1.5">
            <dd className="text-[20px] font-semibold leading-none tracking-[-0.02em] tabular-nums">{value}</dd>
            <dt className="text-[13px] text-subtle">{label}</dt>
          </div>
        ))}
      </dl>
      <div className="flex h-[88px] max-w-[200px] flex-1 items-end gap-2" role="img" aria-label="Minutes d’activité par jour">
        {minutes.map((value, index) => (
          <div key={days[index]} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <div
              className={cn('w-full max-w-4 rounded-full', value > 0 ? 'bg-accent' : 'bg-white/[0.08]')}
              style={{ height: value > 0 ? `${Math.max((value / max) * 100, 14)}%` : '6px' }}
            />
            <span className={cn('text-[11px] font-medium', days[index] === today ? 'text-fg' : 'text-subtle')}>{WEEKDAY_INITIALS[index]}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
