import { ChartColumn, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ColumnChart } from '../../components/charts/ColumnChart';
import { TrendChart } from '../../components/charts/TrendChart';
import { initialPeriod, PeriodPicker, resolvePeriod, type PeriodState } from '../../components/PeriodPicker';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { IconTile } from '../../components/ui/IconTile';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { StatTile } from '../../components/ui/StatTile';
import { getCardioSport } from '../../data/cardioSports';
import { formatDurationLong, formatPace } from '../../domain/cardio/metrics';
import { bucketSeries, computeRecords, inRange, paceSeries, speedSeries, sportDistribution, totalsOf } from '../../domain/cardio/stats';
import { previousRange } from '../../domain/strength/stats';
import { useCardioActivities } from '../../hooks/data/useCardioData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatNumber, percentChange } from '../../utils/format';

const MODES = ['week', 'month', 'year', 'custom'] as const;

type Evolution = 'distance' | 'duration' | 'frequency' | 'pace' | 'speed';
const EVOLUTIONS = [
  { value: 'distance', label: 'Distance' },
  { value: 'duration', label: 'Durée' },
  { value: 'frequency', label: 'Fréquence' },
  { value: 'pace', label: 'Allure course' },
  { value: 'speed', label: 'Vitesse vélo' },
] as const;

export function CardioStatsPage() {
  useDocumentTitle('Statistiques cardio');
  const activities = useCardioActivities();
  const [period, setPeriod] = useState<PeriodState>(() => initialPeriod('month'));
  const [evolution, setEvolution] = useState<Evolution>('distance');

  const { range, label, comparisonLabel } = useMemo(() => resolvePeriod(period), [period]);
  const all = useMemo(() => activities ?? [], [activities]);
  const list = useMemo(() => inRange(all, range), [all, range]);
  const current = useMemo(() => totalsOf(list), [list]);
  const previous = useMemo(() => totalsOf(inRange(all, previousRange(range))), [all, range]);
  const buckets = useMemo(() => bucketSeries(all, range), [all, range]);
  const distribution = useMemo(() => sportDistribution(list), [list]);
  const records = useMemo(() => computeRecords(all), [all]);

  if (activities === undefined) return null;
  if (activities.length === 0) {
    return (
      <EmptyState
        icon={ChartColumn}
        title="Pas encore de statistiques"
        description="Les statistiques sont calculées à partir de vos activités enregistrées."
      />
    );
  }

  const delta = (a: number, b: number) => percentChange(a, b);
  const bucketUnit = buckets[0]?.label.startsWith('Sem.') ? 'semaine' : 'jour';

  return (
    <div className="flex flex-col gap-10">
      <PeriodPicker value={period} onChange={setPeriod} modes={MODES} />

      <section>
        <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Bilan</h2>
        <p className="mb-4 text-[13px] text-subtle">{label}</p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Activités" value={String(current.count)} delta={delta(current.count, previous.count)} deltaLabel={comparisonLabel} />
          <StatTile
            label="Durée totale"
            value={current.durationSeconds ? formatDurationLong(current.durationSeconds) : '0 min'}
            delta={delta(current.durationSeconds, previous.durationSeconds)}
            deltaLabel={comparisonLabel}
          />
          <StatTile label="Distance totale" value={formatNumber(current.distanceKm, 1)} unit="km" delta={delta(current.distanceKm, previous.distanceKm)} deltaLabel={comparisonLabel} />
          <StatTile label="Calories estimées" value={`≈ ${formatNumber(current.calories, 0)}`} unit="kcal" delta={delta(current.calories, previous.calories)} deltaLabel={comparisonLabel} />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-[20px] font-semibold tracking-[-0.02em]">Répartition des sports</h2>
        {distribution.length === 0 ? (
          <p className="text-[14px] text-subtle">Aucune activité sur cette période.</p>
        ) : (
          <Card className="flex flex-col gap-4">
            {distribution.map((d) => {
              const sport = getCardioSport(d.sportId);
              return (
                <div key={d.sportId} className="flex items-center gap-3">
                  <IconTile icon={sport.icon} />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex items-baseline justify-between gap-3">
                      <p className="truncate text-[14px] font-medium">{sport.label}</p>
                      <p className="shrink-0 text-[12px] tabular-nums text-muted">
                        {d.count} séance{d.count > 1 ? 's' : ''} · {formatDurationLong(d.durationSeconds)}
                        {d.distanceKm ? ` · ${formatNumber(d.distanceKm, 1)} km` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${d.share * 100}%` }} />
                      </div>
                      <span className="w-12 text-right text-[12px] tabular-nums text-muted">{formatNumber(d.share * 100, 0)} %</span>
                    </div>
                  </div>
                </div>
              );
            })}
            <p className="text-[12px] text-subtle">Pourcentage du temps total d’activité.</p>
          </Card>
        )}
      </section>

      <section>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Évolution</h2>
            <p className="text-[13px] text-subtle">{label}</p>
          </div>
          <SegmentedControl label="Indicateur" options={EVOLUTIONS} value={evolution} onChange={setEvolution} />
        </div>
        <Card>
          <EvolutionChart evolution={evolution} buckets={buckets} bucketUnit={bucketUnit} list={list} />
        </Card>
      </section>

      <section>
        <h2 className="mb-4 text-[20px] font-semibold tracking-[-0.02em]">Records personnels</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {records.map((r) => {
            const sport = getCardioSport(r.sportId);
            return (
              <Link key={r.id} to={`/cardio/activites/${r.activityId}`}>
                <Card interactive className="h-full p-4 sm:p-5">
                  <p className="flex items-center gap-1.5 text-[13px] text-muted">
                    <Trophy className="size-3.5 text-accent" aria-hidden />
                    {r.title}
                  </p>
                  <p className="mt-3 text-[24px] font-semibold tracking-[-0.02em] tabular-nums">{r.value}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[12px] text-subtle">
                    <sport.icon className="size-3.5" aria-hidden />
                    {r.detail}
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
        <p className="mt-3 text-[12px] text-subtle">
          Les courses ne sont comparées que sur des distances proches (entre la distance visée et +10 %) ; les vitesses à vélo, sur des
          sorties d’au moins 10 km.
        </p>
      </section>
    </div>
  );
}

function EvolutionChart({
  evolution,
  buckets,
  bucketUnit,
  list,
}: {
  evolution: Evolution;
  buckets: ReturnType<typeof bucketSeries>;
  bucketUnit: string;
  list: Parameters<typeof paceSeries>[0];
}) {
  if (evolution === 'pace' || evolution === 'speed') {
    const points = evolution === 'pace' ? paceSeries(list, 'running') : speedSeries(list, 'cycling');
    const subject = evolution === 'pace' ? 'course avec distance' : 'sortie vélo avec distance';
    if (points.length < 2) {
      return <p className="py-12 text-center text-[14px] text-subtle">Au moins deux activités ({subject}) sont nécessaires sur cette période.</p>;
    }
    return (
      <>
        <p className="mb-3 text-[13px] text-muted">
          {evolution === 'pace' ? 'Allure moyenne par course (min/km) — plus bas = plus rapide' : 'Vitesse moyenne par sortie (km/h)'}
        </p>
        <TrendChart
          data={points}
          formatValue={(v) => (evolution === 'pace' ? formatPace(v, '') : formatNumber(v, 1))}
        />
      </>
    );
  }

  const key = evolution === 'distance' ? 'distanceKm' : evolution === 'duration' ? 'hours' : 'count';
  const title =
    evolution === 'distance' ? `Distance (km) par ${bucketUnit}` : evolution === 'duration' ? `Durée (h) par ${bucketUnit}` : `Séances par ${bucketUnit}`;
  return (
    <>
      <p className="mb-3 text-[13px] text-muted">{title}</p>
      <ColumnChart
        data={buckets}
        xKey="label"
        yKey={key}
        formatValue={(v) => formatNumber(v, evolution === 'frequency' ? 0 : 1)}
        title={(d) => `${d.label} · ${d.count} séance${d.count > 1 ? 's' : ''}`}
      />
    </>
  );
}
