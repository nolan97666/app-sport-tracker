import { BOXING_TYPES } from '../../data/boxingTypes';
import type { BoxingSession, BoxingSessionType } from '../../types/boxing';
import { addDays, daysBetween, formatShortDate, parseISODate, startOfMonth, startOfWeek, toISODate } from '../../utils/date';
import type { DateRange } from '../strength/stats';

/**
 * Boxing statistics, always computed from the stored sessions (never invented).
 * Periods without sessions have no average: they are left out of the averages series
 * instead of being drawn as 0.
 */

export interface BoxingTotals {
  count: number;
  minutes: number;
  /** null without sessions. */
  averageMinutes: number | null;
  averageIntensity: number | null;
}

export function totalsOf(list: BoxingSession[]): BoxingTotals {
  const minutes = list.reduce((s, x) => s + x.durationMinutes, 0);
  const intensity = list.reduce((s, x) => s + x.intensity, 0);
  return {
    count: list.length,
    minutes,
    averageMinutes: list.length ? minutes / list.length : null,
    averageIntensity: list.length ? intensity / list.length : null,
  };
}

export function inRange(list: BoxingSession[], range: DateRange): BoxingSession[] {
  return list.filter((s) => s.date >= range.from && s.date <= range.to);
}

export function currentWeekRange(today = new Date()): DateRange {
  const start = startOfWeek(today);
  return { from: toISODate(start), to: toISODate(addDays(start, 6)) };
}

export function currentMonthRange(today = new Date()): DateRange {
  const start = startOfMonth(today);
  return { from: toISODate(start), to: toISODate(new Date(today.getFullYear(), today.getMonth() + 1, 0)) };
}

export interface TypeShare {
  type: BoxingSessionType;
  count: number;
  minutes: number;
  /** Share of the total time, 0–1. */
  share: number;
}

export function typeDistribution(list: BoxingSession[]): TypeShare[] {
  const total = list.reduce((s, x) => s + x.durationMinutes, 0);
  return BOXING_TYPES.map(({ id }) => {
    const items = list.filter((s) => s.type === id);
    const minutes = items.reduce((s, x) => s + x.durationMinutes, 0);
    return { type: id, count: items.length, minutes, share: total ? minutes / total : 0 };
  })
    .filter((t) => t.count > 0)
    .sort((a, b) => b.minutes - a.minutes);
}

export interface BoxingBucket {
  key: string;
  label: string;
  count: number;
  minutes: number;
  hours: number;
  /** null when the bucket has no session. */
  averageMinutes: number | null;
  averageIntensity: number | null;
}

function bucket(key: string, label: string, items: BoxingSession[]): BoxingBucket {
  const t = totalsOf(items);
  return { key, label, count: t.count, minutes: t.minutes, hours: t.minutes / 60, averageMinutes: t.averageMinutes, averageIntensity: t.averageIntensity };
}

/** One point per week over the last `weeks` weeks (current week included). */
export function weeklySeries(list: BoxingSession[], weeks: number, today = new Date()): BoxingBucket[] {
  const points: BoxingBucket[] = [];
  let cursor = addDays(startOfWeek(today), -7 * (weeks - 1));
  for (let i = 0; i < weeks; i++) {
    const from = toISODate(cursor);
    const to = toISODate(addDays(cursor, 6));
    points.push(bucket(from, formatShortDate(cursor), inRange(list, { from, to })));
    cursor = addDays(cursor, 7);
  }
  return points;
}

export type BucketUnit = 'jour' | 'semaine' | 'mois';

/** Default granularity for a range: per day (≤ 14 days), per week (≤ 6 months), else per month. */
export function defaultUnit(range: DateRange): BucketUnit {
  const days = daysBetween(range.from, range.to);
  return days <= 14 ? 'jour' : days <= 186 ? 'semaine' : 'mois';
}

/** Buckets covering the range (gaps included, so regularity is visible). */
export function periodSeries(list: BoxingSession[], range: DateRange, unit: BucketUnit = defaultUnit(range)): { unit: BucketUnit; points: BoxingBucket[] } {
  const end = parseISODate(range.to);
  const points: BoxingBucket[] = [];

  if (unit === 'jour') {
    for (let d = parseISODate(range.from); d <= end; d = addDays(d, 1)) {
      const iso = toISODate(d);
      points.push(bucket(iso, formatShortDate(d), list.filter((s) => s.date === iso)));
    }
    return { unit: 'jour', points };
  }
  if (unit === 'semaine') {
    for (let d = startOfWeek(parseISODate(range.from)); d <= end; d = addDays(d, 7)) {
      const from = toISODate(d);
      points.push(bucket(from, `Sem. ${formatShortDate(d)}`, inRange(list, { from, to: toISODate(addDays(d, 6)) })));
    }
    return { unit: 'semaine', points };
  }
  for (let d = startOfMonth(parseISODate(range.from)); d <= end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const from = toISODate(d);
    const to = toISODate(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    points.push(bucket(from, d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }), inRange(list, { from, to })));
  }
  return { unit: 'mois', points };
}
