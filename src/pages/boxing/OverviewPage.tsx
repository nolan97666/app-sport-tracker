import { CalendarDays, HandFist, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MonthCalendar } from '../../components/calendar/MonthCalendar';
import { ColumnChart } from '../../components/charts/ColumnChart';
import { buttonClass } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { StatTile } from '../../components/ui/StatTile';
import { currentMonthRange, currentWeekRange, inRange, totalsOf, typeDistribution, weeklySeries } from '../../domain/boxing/stats';
import { useBoxingSessions } from '../../hooks/data/useBoxingData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatFullDate, parseISODate, startOfMonth, todayISO } from '../../utils/date';
import { formatDuration, formatNumber } from '../../utils/format';
import { SessionRow, TypeDistribution } from './components/BoxingParts';

/** Boxing dashboard: key figures, weekly volume, calendar and latest sessions. */
export function OverviewPage() {
  useDocumentTitle('Boxe');
  const sessions = useBoxingSessions();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState(todayISO());

  const all = useMemo(() => sessions ?? [], [sessions]);
  const week = useMemo(() => totalsOf(inRange(all, currentWeekRange())), [all]);
  const monthTotals = useMemo(() => totalsOf(inRange(all, currentMonthRange())), [all]);
  const overall = useMemo(() => totalsOf(all), [all]);
  const series = useMemo(() => weeklySeries(all, 12), [all]);
  const shares = useMemo(() => typeDistribution(all), [all]);
  const activeDays = useMemo(() => new Set(all.map((s) => s.date)), [all]);
  const daySessions = all.filter((s) => s.date === selected);

  if (sessions === undefined) return <LoadingState />;
  if (sessions.length === 0) {
    return (
      <EmptyState icon={HandFist} title="Aucune séance enregistrée" description="Enregistrez votre première séance de boxe fitness après l’avoir effectuée.">
        <Link to="/boxe/nouvelle" className={buttonClass('accent')}>
          <Plus className="size-4" aria-hidden />
          Nouvelle séance
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="flex flex-col gap-7 md:gap-10">
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Indicateurs">
        <StatTile label="Séances cette semaine" value={String(week.count)} />
        <StatTile label="Séances ce mois-ci" value={String(monthTotals.count)} />
        <StatTile label="Temps total" value={formatDuration(overall.minutes)} />
        <StatTile label="Durée moyenne" value={overall.averageMinutes !== null ? formatDuration(overall.averageMinutes) : '—'} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <h2 className="text-[17px] font-semibold tracking-[-0.015em]">Volume d’activité</h2>
          <p className="mb-4 text-[13px] text-subtle">Minutes par semaine, 12 dernières semaines</p>
          <ColumnChart
            data={series}
            xKey="label"
            yKey="minutes"
            formatValue={(v) => `${formatNumber(v, 0)} min`}
            formatTick={(v) => formatNumber(v, 0)}
            title={(d) => `Semaine du ${d.label} · ${d.count} séance${d.count > 1 ? 's' : ''}`}
          />
        </Card>
        <Card>
          <h2 className="mb-4 text-[17px] font-semibold tracking-[-0.015em]">Types de séances</h2>
          <TypeDistribution shares={shares} />
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
        <Card>
          <MonthCalendar
            month={month}
            onMonthChange={setMonth}
            selected={selected}
            onSelect={(iso) => {
              setSelected(iso);
              const d = parseISODate(iso);
              if (d.getMonth() !== month.getMonth() || d.getFullYear() !== month.getFullYear()) setMonth(startOfMonth(d));
            }}
            activeDays={activeDays}
          />
        </Card>
        <div aria-live="polite">
          <h2 className="mb-3 text-[17px] font-semibold tracking-[-0.015em]">{formatFullDate(parseISODate(selected))}</h2>
          {daySessions.length === 0 ? (
            <Card className="flex flex-col items-center py-10 text-center">
              <CalendarDays className="size-6 text-subtle" aria-hidden />
              <p className="mt-3 text-[15px] font-medium">Aucune séance ce jour-là</p>
              <p className="mt-1 text-[13px] text-subtle">Les jours en vert sont ceux où vous avez pratiqué.</p>
            </Card>
          ) : (
            <Card className="p-1.5 sm:p-2">
              {daySessions.map((s) => (
                <SessionRow key={s.id} session={s} showDate={false} />
              ))}
            </Card>
          )}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Dernières séances</h2>
          <Link to="/boxe/historique" className="hit shrink-0 text-[15px] font-medium text-muted hover:text-fg desk:text-[14px]">
            Tout l’historique
          </Link>
        </div>
        <Card className="p-1.5 sm:p-2">
          {sessions.slice(0, 5).map((s) => (
            <SessionRow key={s.id} session={s} />
          ))}
        </Card>
      </section>
    </div>
  );
}
