import { HeartPulse, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ColumnChart } from '../../components/charts/ColumnChart';
import { initialPeriod, PeriodPicker, resolvePeriod, type PeriodState } from '../../components/PeriodPicker';
import { buttonClass } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { StatTile } from '../../components/ui/StatTile';
import { formatDurationLong } from '../../domain/cardio/metrics';
import { inRange, totalsOf, weeklySeries } from '../../domain/cardio/stats';
import { previousRange } from '../../domain/strength/stats';
import { useCardioActivities } from '../../hooks/data/useCardioData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatNumber, percentChange } from '../../utils/format';
import { ActivityRow } from './components/ActivityRow';

const MODES = ['week', 'month', 'year', 'custom'] as const;

type ChartMetric = 'hours' | 'distanceKm' | 'count';
const METRICS = [
  { value: 'hours', label: 'Temps' },
  { value: 'distanceKm', label: 'Distance' },
  { value: 'count', label: 'Séances' },
] as const;
const SPANS = [
  { value: '8', label: '8 sem.' },
  { value: '12', label: '12 sem.' },
  { value: '26', label: '6 mois' },
  { value: '52', label: '1 an' },
] as const;

export function OverviewPage() {
  useDocumentTitle('Cardio');
  const activities = useCardioActivities();
  const [period, setPeriod] = useState<PeriodState>(() => initialPeriod('week'));
  const [metric, setMetric] = useState<ChartMetric>('hours');
  const [span, setSpan] = useState<(typeof SPANS)[number]['value']>('12');

  const { range, label, comparisonLabel } = useMemo(() => resolvePeriod(period), [period]);
  const all = useMemo(() => activities ?? [], [activities]);
  const current = useMemo(() => totalsOf(inRange(all, range)), [all, range]);
  const previous = useMemo(() => totalsOf(inRange(all, previousRange(range))), [all, range]);
  const series = useMemo(() => weeklySeries(all, Number(span)), [all, span]);

  if (activities === undefined) return null;
  if (activities.length === 0) {
    return (
      <EmptyState icon={HeartPulse} title="Aucune activité enregistrée" description="Enregistrez votre première sortie : course, vélo, natation, match…">
        <Link to="/cardio/enregistrer" className={buttonClass('accent')}>
          <Plus className="size-4" aria-hidden />
          Enregistrer une activité
        </Link>
      </EmptyState>
    );
  }

  const delta = (a: number, b: number) => percentChange(a, b);
  const formatMetric = (v: number) =>
    metric === 'hours' ? `${formatNumber(v, 1)} h` : metric === 'distanceKm' ? `${formatNumber(v, 1)} km` : formatNumber(v, 0);

  return (
    <div className="flex flex-col gap-7 md:gap-10">
      <section>
        <PeriodPicker value={period} onChange={setPeriod} modes={MODES} />
        <p className="mb-3 mt-2 text-[13px] text-subtle md:mt-4 max-md:sr-only">{label}</p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Activités" value={String(current.count)} delta={delta(current.count, previous.count)} deltaLabel={comparisonLabel} />
          <StatTile
            label="Temps total"
            value={current.durationSeconds ? formatDurationLong(current.durationSeconds) : '0 min'}
            delta={delta(current.durationSeconds, previous.durationSeconds)}
            deltaLabel={comparisonLabel}
          />
          <StatTile
            label="Distance"
            value={formatNumber(current.distanceKm, 1)}
            unit="km"
            delta={delta(current.distanceKm, previous.distanceKm)}
            deltaLabel={comparisonLabel}
          />
          <StatTile
            label="Calories estimées"
            value={`≈ ${formatNumber(current.calories, 0)}`}
            unit="kcal"
            delta={delta(current.calories, previous.calories)}
            deltaLabel={comparisonLabel}
          />
        </div>
        {current.withoutCalories > 0 && (
          <p className="mt-2 text-[12px] text-subtle">
            {current.withoutCalories} activité{current.withoutCalories > 1 ? 's' : ''} sans estimation de calories (non comptée
            {current.withoutCalories > 1 ? 's' : ''}).
          </p>
        )}
      </section>

      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Volume d’activité</h2>
            <p className="text-[13px] text-subtle">Par semaine</p>
          </div>
          <div className="flex flex-col gap-2 md:flex-row md:flex-wrap">
            <SegmentedControl label="Indicateur" options={METRICS} value={metric} onChange={setMetric} />
            <SegmentedControl label="Période du graphique" options={SPANS} value={span} onChange={setSpan} />
          </div>
        </div>
        <Card>
          <ColumnChart
            data={series}
            xKey="label"
            yKey={metric}
            formatValue={formatMetric}
            title={(d) => `Semaine du ${d.label} · ${d.count} séance${d.count > 1 ? 's' : ''}`}
          />
        </Card>
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Activités récentes</h2>
          <Link to="/cardio/historique" className="hit shrink-0 text-[15px] font-medium text-muted hover:text-fg desk:text-[14px]">
            Tout l’historique
          </Link>
        </div>
        <Card className="p-1.5 sm:p-2">
          {activities.slice(0, 6).map((a) => (
            <ActivityRow key={a.id} activity={a} />
          ))}
        </Card>
      </section>
    </div>
  );
}
