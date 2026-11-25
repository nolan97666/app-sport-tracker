import { BODY_METRICS, readMetric, type BodyMetric } from '../data/bodyMetrics';
import type { BodyMetricKey, MeasurementEntry } from '../types/measurement';

export interface MetricPoint {
  entryId: string;
  date: string;
  value: number;
}

/** Recorded values of one metric, oldest first (entries without it are skipped). */
export function metricSeries(entries: MeasurementEntry[], key: BodyMetricKey): MetricPoint[] {
  return entries
    .map((entry) => ({ entryId: entry.id, date: entry.date, value: readMetric(entry, key), createdAt: entry.createdAt }))
    .filter((p): p is MetricPoint & { createdAt: string } => p.value !== null)
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
    .map(({ entryId, date, value }) => ({ entryId, date, value }));
}

export interface LatestMetric {
  metric: BodyMetric;
  latest: MetricPoint;
  previous: MetricPoint | null;
}

/** Most recent known value of every metric, with the value measured before it. */
export function latestMetrics(entries: MeasurementEntry[]): LatestMetric[] {
  return BODY_METRICS.flatMap((metric) => {
    const series = metricSeries(entries, metric.key);
    const latest = series[series.length - 1];
    return latest ? [{ metric, latest, previous: series[series.length - 2] ?? null }] : [];
  });
}
