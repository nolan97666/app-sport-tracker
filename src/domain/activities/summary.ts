import type { SectionId } from '../../types/navigation';
import { addDays, parseISODate, startOfWeek, toISODate } from '../../utils/date';
import type { DateRange } from '../strength/stats';
import type { DatedActivity } from './sources';

/** Statistics shared by every sport, computed from the normalized activities. */

export interface ActivityTotals {
  count: number;
  /** Sum of the known durations. */
  minutes: number;
  activeDays: number;
}

export function activityTotals(list: DatedActivity[]): ActivityTotals {
  return {
    count: list.length,
    minutes: list.reduce((sum, a) => sum + (a.durationMinutes ?? 0), 0),
    activeDays: new Set(list.map((a) => a.date)).size,
  };
}

export function activitiesInRange(list: DatedActivity[], range: DateRange): DatedActivity[] {
  return list.filter((a) => a.date >= range.from && a.date <= range.to);
}

/** Monday-first ISO days of the week containing `date`. */
export function weekDays(date: Date): string[] {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => toISODate(addDays(start, i)));
}

export type SummaryUnit = 'day' | 'week' | 'month';

export interface SummaryBucket {
  key: string;
  label: string;
  minutes: number;
  count: number;
}

/** Time per day, week or month over the range, empty periods included. */
export function activityBuckets(list: DatedActivity[], range: DateRange, unit: SummaryUnit): SummaryBucket[] {
  const buckets: SummaryBucket[] = [];
  const end = parseISODate(range.to);
  let cursor = parseISODate(range.from);
  if (unit === 'week') cursor = startOfWeek(cursor);

  while (cursor <= end) {
    const next =
      unit === 'month' ? new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1) : addDays(cursor, unit === 'week' ? 7 : 1);
    const from = toISODate(cursor);
    const items = activitiesInRange(activitiesInRange(list, range), { from, to: toISODate(addDays(next, -1)) });
    const label =
      unit === 'month'
        ? cursor.toLocaleDateString('fr-FR', { month: 'narrow' })
        : unit === 'week'
          ? cursor.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
          : cursor.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');
    const totals = activityTotals(items);
    buckets.push({ key: from, label, minutes: totals.minutes, count: totals.count });
    cursor = next;
  }
  return buckets;
}

export interface SectionShare extends ActivityTotals {
  sectionId: SectionId;
  /** Share of the sessions, 0–1 (every session counts, even without a duration). */
  share: number;
}

export function sectionShares(list: DatedActivity[]): SectionShare[] {
  return [...new Set(list.map((a) => a.sectionId))]
    .map((sectionId) => {
      const totals = activityTotals(list.filter((a) => a.sectionId === sectionId));
      return { sectionId, ...totals, share: totals.count / list.length };
    })
    .sort((a, b) => b.count - a.count);
}
