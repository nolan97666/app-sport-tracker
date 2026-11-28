import { ChartLine, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TrendChart } from '../../components/charts/TrendChart';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { removeMeasurementValue } from '../../services/measurementService';
import { EmptyState } from '../../components/ui/EmptyState';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { BODY_METRICS, getBodyMetric } from '../../data/bodyMetrics';
import { metricSeries } from '../../domain/measurements';
import { useMeasurements } from '../../hooks/data/useBodyData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import type { BodyMetricKey } from '../../types/measurement';
import { cn } from '../../utils/cn';
import { addMonths, formatFullDate, formatShortDate, parseISODate, toISODate } from '../../utils/date';
import { formatNumber, formatSigned } from '../../utils/format';

type Span = '1m' | '3m' | '6m' | '1y' | 'all';
const SPANS = [
  { value: '1m', label: '1 mois' },
  { value: '3m', label: '3 mois' },
  { value: '6m', label: '6 mois' },
  { value: '1y', label: '1 an' },
  { value: 'all', label: 'Tout' },
] as const;
const MONTHS: Record<Exclude<Span, 'all'>, number> = { '1m': 1, '3m': 3, '6m': 6, '1y': 12 };

/** Evolution of one chosen measurement over a chosen period. */
export function ChartsPage() {
  useDocumentTitle('Graphiques de progression');
  const entries = useMeasurements();
  const [params, setParams] = useSearchParams();
  const [span, setSpan] = useState<Span>('all');
  const [pointToDelete, setPointToDelete] = useState<{ entryId: string; date: string; value: number } | null>(null);

  const requested = params.get('mesure') as BodyMetricKey | null;
  const metricKey: BodyMetricKey = BODY_METRICS.some((m) => m.key === requested) ? requested! : 'weight';
  const metric = getBodyMetric(metricKey);

  const available = useMemo(
    () => new Set(BODY_METRICS.filter((m) => metricSeries(entries ?? [], m.key).length > 0).map((m) => m.key)),
    [entries],
  );

  const series = useMemo(() => {
    const all = metricSeries(entries ?? [], metricKey);
    if (span === 'all') return all;
    const from = toISODate(addMonths(new Date(), -MONTHS[span]));
    return all.filter((p) => p.date >= from);
  }, [entries, metricKey, span]);

  if (entries === undefined) return null;
  if (entries.length === 0) {
    return <EmptyState icon={ChartLine} title="Aucune donnée" description="Enregistrez des mesures pour visualiser leur évolution." />;
  }

  const first = series[0];
  const last = series[series.length - 1];
  const values = series.map((p) => p.value);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-[13px] font-medium text-muted">Mesure</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Mesure affichée">
          {BODY_METRICS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setParams({ mesure: m.key }, { replace: true })}
              aria-pressed={m.key === metricKey}
              className={cn(
                'h-8 rounded-full px-3.5 text-[13px] font-medium transition-colors',
                m.key === metricKey
                  ? 'bg-fg text-canvas'
                  : available.has(m.key)
                    ? 'bg-white/[0.06] text-muted hover:text-fg'
                    : 'bg-white/[0.03] text-subtle/60 hover:text-subtle',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <SegmentedControl label="Période" options={SPANS} value={span} onChange={setSpan} />

      <Card>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[17px] font-semibold">
            {metric.label} <span className="text-[13px] font-normal text-subtle">({metric.unit})</span>
          </h2>
          {first && last && series.length > 1 && (
            <p className="text-[13px] text-muted">
              {formatSigned(last.value - first.value, 1)} {metric.unit} entre le {formatShortDate(parseISODate(first.date))} et le{' '}
              {formatShortDate(parseISODate(last.date))}
            </p>
          )}
        </div>

        {series.length === 0 ? (
          <p className="py-12 text-center text-[14px] text-subtle">Aucune valeur de « {metric.label} » sur cette période.</p>
        ) : series.length === 1 ? (
          <p className="py-12 text-center text-[14px] text-subtle">
            Une seule valeur sur cette période ({formatNumber(series[0]!.value, 1)} {metric.unit}). Le graphique apparaîtra dès la deuxième.
          </p>
        ) : (
          <TrendChart
            data={series.map((p) => ({ key: p.entryId, label: formatShortDate(parseISODate(p.date)), value: p.value }))}
            formatValue={(v) => formatNumber(v, 1)}
            height={280}
          />
        )}

        {series.length > 1 && (
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-hairline pt-4 text-center">
            {[
              { label: 'Minimum', value: Math.min(...values) },
              { label: 'Maximum', value: Math.max(...values) },
              { label: 'Mesures', value: series.length, raw: true },
            ].map((s) => (
              <div key={s.label}>
                <dt className="text-[12px] text-subtle">{s.label}</dt>
                <dd className="text-[16px] font-semibold tabular-nums">
                  {s.raw ? s.value : `${formatNumber(s.value, 1)} ${metric.unit}`}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Card>

      {series.length > 0 && (
        <Card className="p-0 sm:p-0">
          <table className="w-full text-[14px]">
            <caption className="px-5 pt-4 text-left text-[13px] font-medium text-muted">Valeurs enregistrées</caption>
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-subtle">
                <th className="px-5 py-2 font-medium">Date</th>
                <th className="px-5 py-2 text-right font-medium">{metric.label}</th>
                <th className="w-12 pr-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {[...series].reverse().map((p) => (
                <tr key={p.entryId} className="border-t border-hairline">
                  <td className="px-5 py-2.5">{formatFullDate(parseISODate(p.date))}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">
                    {formatNumber(p.value, 1)} {metric.unit}
                  </td>
                  <td className="w-12 pr-3 text-right">
                    <button
                      type="button"
                      onClick={() => setPointToDelete({ entryId: p.entryId, date: p.date, value: p.value })}
                      aria-label={`Supprimer la mesure du ${formatFullDate(parseISODate(p.date))}`}
                      className="inline-flex size-7 items-center justify-center rounded-full text-subtle transition-colors hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <ConfirmDialog
        open={pointToDelete !== null}
        title="Supprimer cette mesure ?"
        message={
          pointToDelete
            ? `${metric.label} du ${formatFullDate(parseISODate(pointToDelete.date))} (${formatNumber(pointToDelete.value, 1)} ${metric.unit}) sera supprimé. Les autres mesures de cette entrée sont conservées ; une entrée qui n’a plus aucune valeur ni photo est supprimée.`
            : ''
        }
        onCancel={() => setPointToDelete(null)}
        onConfirm={async () => {
          if (pointToDelete) await removeMeasurementValue(pointToDelete.entryId, metricKey);
          setPointToDelete(null);
        }}
      />
    </div>
  );
}
