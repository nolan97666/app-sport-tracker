import { ChartColumn } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ColumnChart } from '../../components/charts/ColumnChart';
import { TrendChart } from '../../components/charts/TrendChart';
import { initialPeriod, PeriodPicker, resolvePeriod, type PeriodMode, type PeriodState } from '../../components/PeriodPicker';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { StatTile } from '../../components/ui/StatTile';
import { inRange, periodSeries, totalsOf, typeDistribution, type BoxingBucket, type BucketUnit } from '../../domain/boxing/stats';
import { previousRange } from '../../domain/strength/stats';
import { useBoxingSessions } from '../../hooks/data/useBoxingData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatDuration, formatNumber, percentChange } from '../../utils/format';
import { TypeDistribution } from './components/BoxingParts';

const MODES = ['week', 'month', 'year'] as const;
const UNIT_BY_MODE: Record<PeriodMode, BucketUnit | undefined> = { week: 'jour', month: 'semaine', year: 'mois', custom: undefined };

export function StatsPage() {
  useDocumentTitle('Statistiques boxe');
  const sessions = useBoxingSessions();
  const [period, setPeriod] = useState<PeriodState>(() => initialPeriod('month'));

  const { range, label, comparisonLabel } = useMemo(() => resolvePeriod(period), [period]);
  const all = useMemo(() => sessions ?? [], [sessions]);
  const list = useMemo(() => inRange(all, range), [all, range]);
  const current = useMemo(() => totalsOf(list), [list]);
  const previous = useMemo(() => totalsOf(inRange(all, previousRange(range))), [all, range]);
  const { unit, points } = useMemo(() => periodSeries(all, range, UNIT_BY_MODE[period.mode]), [all, range, period.mode]);
  const shares = useMemo(() => typeDistribution(list), [list]);

  if (sessions === undefined) return <LoadingState />;
  if (sessions.length === 0) {
    return <EmptyState icon={ChartColumn} title="Pas encore de statistiques" description="Les statistiques sont calculées à partir de vos séances enregistrées." />;
  }

  const delta = (a: number | null, b: number | null) => (a === null || b === null ? null : percentChange(a, b));
  const withSessions = points.filter((p) => p.count > 0);

  return (
    <div className="flex flex-col gap-7 md:gap-10">
      <PeriodPicker value={period} onChange={setPeriod} modes={MODES} />

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Bilan</h2>
        <p className="mb-4 text-[13px] text-subtle">{label}</p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Séances" value={String(current.count)} delta={delta(current.count, previous.count)} deltaLabel={comparisonLabel} />
          <StatTile label="Temps total" value={current.minutes ? formatDuration(current.minutes) : '0 min'} delta={delta(current.minutes, previous.minutes)} deltaLabel={comparisonLabel} />
          <StatTile
            label="Durée moyenne"
            value={current.averageMinutes !== null ? formatDuration(current.averageMinutes) : '—'}
            delta={delta(current.averageMinutes, previous.averageMinutes)}
            deltaLabel={comparisonLabel}
          />
          <StatTile
            label="Intensité moyenne"
            value={current.averageIntensity !== null ? formatNumber(current.averageIntensity, 1) : '—'}
            unit={current.averageIntensity !== null ? '/ 5' : undefined}
            delta={delta(current.averageIntensity, previous.averageIntensity)}
            deltaLabel={comparisonLabel}
          />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Temps d’entraînement" subtitle={`Minutes par ${unit}`}>
          <ColumnChart
            data={points}
            xKey="label"
            yKey="minutes"
            formatValue={(v) => `${formatNumber(v, 0)} min`}
            formatTick={(v) => formatNumber(v, 0)}
            title={bucketTitle}
          />
        </ChartCard>
        <ChartCard title="Nombre de séances" subtitle={`Par ${unit}`}>
          <ColumnChart data={points} xKey="label" yKey="count" formatValue={(v) => formatNumber(v, 0)} integer title={bucketTitle} />
        </ChartCard>
        <ChartCard title="Durée moyenne des séances" subtitle={`Par ${unit}, périodes avec au moins une séance`}>
          <AverageTrend points={withSessions} pick={(p) => p.averageMinutes} format={(v) => `${formatNumber(v, 0)} min`} />
        </ChartCard>
        <ChartCard title="Intensité ressentie" subtitle={`Moyenne par ${unit} (1 à 5)`}>
          <AverageTrend points={withSessions} pick={(p) => p.averageIntensity} format={(v) => formatNumber(v, 1)} domain={[1, 5]} />
        </ChartCard>
      </section>

      <section>
        <ChartCard title="Répartition des types de séances" subtitle={label}>
          <TypeDistribution shares={shares} />
        </ChartCard>
      </section>
    </div>
  );
}

const bucketTitle = (d: BoxingBucket) => `${d.label} · ${d.count} séance${d.count > 1 ? 's' : ''} · ${formatDuration(d.minutes)}`;

function ChartCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <Card>
      <h3 className="text-[16px] font-semibold tracking-[-0.015em]">{title}</h3>
      <p className="mb-4 text-[12px] text-subtle">{subtitle}</p>
      {children}
    </Card>
  );
}

function AverageTrend({
  points,
  pick,
  format,
  domain,
}: {
  points: BoxingBucket[];
  pick: (p: BoxingBucket) => number | null;
  format: (v: number) => string;
  domain?: [number, number];
}) {
  if (points.length < 2) {
    return <p className="flex h-[220px] items-center justify-center text-center text-[14px] text-subtle">Il faut des séances sur au moins deux périodes pour afficher une évolution.</p>;
  }
  return (
    <TrendChart
      height={220}
      data={points.map((p) => ({ key: p.key, label: p.label, value: pick(p) ?? 0, caption: `${p.count} séance${p.count > 1 ? 's' : ''}` }))}
      formatValue={format}
      domain={domain}
    />
  );
}
