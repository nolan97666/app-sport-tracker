import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ActivityList } from '../../components/activities/ActivityList';
import { MonthCalendar } from '../../components/calendar/MonthCalendar';
import { ColumnChart } from '../../components/charts/ColumnChart';
import { initialPeriod, PeriodPicker, resolvePeriod, type PeriodMode } from '../../components/PeriodPicker';
import { Card } from '../../components/ui/Card';
import { LoadingState } from '../../components/ui/LoadingState';
import { PageHeader } from '../../components/ui/PageHeader';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { StatTile } from '../../components/ui/StatTile';
import type { DatedActivity } from '../../domain/activities/sources';
import { activitiesInRange, activityBuckets, activityTotals, sectionShares, type SummaryUnit } from '../../domain/activities/summary';
import { useDayActivities } from '../../hooks/data/useDayActivities';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getNavItem } from '../../navigation/navItems';
import type { SectionId } from '../../types/navigation';
import { formatLongDate, parseISODate, startOfMonth, todayISO } from '../../utils/date';
import { formatDuration, formatNumber } from '../../utils/format';

const SPORTS: readonly SectionId[] = ['strength', 'cardio', 'boxing', 'free'];

/** Statistics page of each sport. Free activities only have a list. */
const STATS_PATH: Partial<Record<SectionId, string>> = {
  strength: '/musculation/statistiques',
  cardio: '/cardio/statistiques',
  boxing: '/boxe/statistiques',
  free: '/activite-libre',
};

const VIEWS = [
  { value: 'calendar', label: 'Calendrier' },
  { value: 'stats', label: 'Statistiques' },
] as const;

/** Every sport in one place: shortcuts, shared calendar and overall statistics. */
export function ActivitiesPage() {
  useDocumentTitle('Activités');
  const [params, setParams] = useSearchParams();
  const view = params.get('vue') === 'stats' ? 'stats' : 'calendar';
  const { byDate, isLoading } = useDayActivities();
  const all = useMemo(() => [...byDate.values()].flat(), [byDate]);

  return (
    <>
      <PageHeader title="Activités" />
      <nav aria-label="Sports" className="mb-5 grid grid-cols-4 gap-2">
        {SPORTS.map((id) => {
          const { label, path, icon: Icon } = getNavItem(id);
          return (
            <Link key={id} to={path} className="flex min-w-0 flex-col items-center gap-2 text-[13px] font-medium">
              <span className="glass flex h-16 w-full items-center justify-center rounded-[22px] text-accent">
                <Icon className="size-7" strokeWidth={1.6} aria-hidden />
              </span>
              <span className="max-w-full truncate">{id === 'free' ? 'Libre' : label}</span>
            </Link>
          );
        })}
      </nav>

      <SegmentedControl
        label="Affichage"
        options={VIEWS}
        value={view}
        onChange={(next) => setParams(next === 'stats' ? { vue: 'stats' } : {}, { replace: true })}
        className="mb-4"
      />

      {isLoading ? <LoadingState /> : view === 'stats' ? <StatsView all={all} /> : <CalendarView byDate={byDate} />}
    </>
  );
}

function CalendarView({ byDate }: { byDate: Map<string, DatedActivity[]> }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(todayISO());
  const activeDays = useMemo(() => new Set(byDate.keys()), [byDate]);
  const activities = byDate.get(selected) ?? [];

  return (
    <div className="grid animate-fade-in gap-5 lg:grid-cols-2 lg:items-start">
      <Card>
        <MonthCalendar month={month} onMonthChange={setMonth} selected={selected} onSelect={setSelected} activeDays={activeDays} />
      </Card>
      <section aria-live="polite">
        <h2 className="mb-2.5 px-1 text-[20px] font-semibold tracking-[-0.02em]">{formatLongDate(parseISODate(selected))}</h2>
        {activities.length > 0 ? (
          <ActivityList activities={activities} />
        ) : (
          <p className="px-1 text-[15px] text-subtle">Aucune activité ce jour-là.</p>
        )}
      </section>
    </div>
  );
}

const MODES = ['week', 'month', 'year'] as const;
const UNITS: Record<PeriodMode, SummaryUnit> = { week: 'day', month: 'week', year: 'month', custom: 'week' };
const UNIT_LABELS: Record<SummaryUnit, string> = { day: 'par jour', week: 'par semaine', month: 'par mois' };

function StatsView({ all }: { all: DatedActivity[] }) {
  const [period, setPeriod] = useState(() => initialPeriod('week'));
  const { range } = useMemo(() => resolvePeriod(period), [period]);
  const unit = UNITS[period.mode];
  const list = useMemo(() => activitiesInRange(all, range), [all, range]);
  const buckets = useMemo(() => activityBuckets(all, range, unit), [all, range, unit]);
  const totals = activityTotals(list);

  return (
    <div className="flex animate-fade-in flex-col gap-4">
      <PeriodPicker value={period} onChange={setPeriod} modes={MODES} />

      <div className="grid grid-cols-3 gap-2.5">
        <StatTile label="Séances" value={String(totals.count)} />
        <StatTile label="Temps" value={formatDuration(totals.minutes)} className="max-md:[&_span]:text-[21px]" />
        <StatTile label="Jours actifs" value={String(totals.activeDays)} />
      </div>

      <Card>
        <h2 className="text-[17px] font-semibold">Temps d’activité</h2>
        <p className="mb-3 text-[13px] text-subtle">Minutes {UNIT_LABELS[unit]}</p>
        <ColumnChart
          data={buckets}
          xKey="label"
          yKey="minutes"
          formatValue={(v) => `${formatNumber(v, 0)} min`}
          formatTick={(v) => formatNumber(v, 0)}
          title={(d) => `${d.count} séance${d.count > 1 ? 's' : ''}`}
        />
      </Card>

      {list.length === 0 ? (
        <p className="px-1 text-[15px] text-subtle">Aucune activité sur cette période.</p>
      ) : (
        <section>
          <h2 className="mb-2.5 px-1 text-[20px] font-semibold tracking-[-0.02em]">Par sport</h2>
          <div className="glass overflow-hidden rounded-card">
            {sectionShares(list).map((share) => {
              const { label, icon: Icon, path } = getNavItem(share.sectionId);
              return (
                <Link
                  key={share.sectionId}
                  to={STATS_PATH[share.sectionId] ?? path}
                  className="flex min-h-[68px] items-center gap-3.5 border-b border-hairline px-4 py-3 last:border-b-0 active:bg-white/[0.06]"
                >
                  <Icon className="size-5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="mb-2 flex items-baseline justify-between gap-3">
                      <span className="truncate text-[16px] font-medium">{label}</span>
                      <span className="shrink-0 text-[13px] tabular-nums text-muted">
                        {share.count} · {formatDuration(share.minutes)}
                      </span>
                    </span>
                    <span className="block h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                      <span className="block h-full rounded-full bg-accent" style={{ width: `${share.share * 100}%` }} />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
          <p className="mt-2 px-1 text-[13px] text-subtle">Répartition en nombre de séances.</p>
        </section>
      )}
    </div>
  );
}
