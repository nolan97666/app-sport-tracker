import { CARDIO_SPORTS, getCardioSport } from '../../data/cardioSports';
import type { CardioActivity, CardioSportId } from '../../types/cardio';
import { addDays, daysBetween, formatShortDate, parseISODate, startOfWeek, toISODate } from '../../utils/date';
import type { DateRange } from '../strength/stats';
import { formatClock, formatDistance, formatPace, formatSpeed, paceSeconds, speedKmh } from './metrics';

/**
 * Cardio statistics, all computed from the stored activities.
 * Shared by the Cardio pages, the Nutrition journal (calories burned) and the Dashboard.
 */

export interface CardioTotals {
  count: number;
  durationSeconds: number;
  distanceKm: number;
  /** Sum of the known calorie values (estimated or entered). */
  calories: number;
  /** Activities without any calorie value (not counted in `calories`). */
  withoutCalories: number;
}

export function totalsOf(list: CardioActivity[]): CardioTotals {
  return list.reduce<CardioTotals>(
    (t, a) => ({
      count: t.count + 1,
      durationSeconds: t.durationSeconds + a.durationSeconds,
      distanceKm: t.distanceKm + (a.distanceKm ?? 0),
      calories: t.calories + (a.calories ?? 0),
      withoutCalories: t.withoutCalories + (a.calories === null ? 1 : 0),
    }),
    { count: 0, durationSeconds: 0, distanceKm: 0, calories: 0, withoutCalories: 0 },
  );
}

export function inRange(list: CardioActivity[], range: DateRange): CardioActivity[] {
  return list.filter((a) => a.date >= range.from && a.date <= range.to);
}

/** Totals of one day (Nutrition "calories dépensées", Dashboard). */
export function dayTotals(list: CardioActivity[], date: string): CardioTotals {
  return totalsOf(list.filter((a) => a.date === date));
}

/** Most recent first: date, then start time, then creation. */
export function sortActivitiesDesc(list: CardioActivity[]): CardioActivity[] {
  return [...list].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (b.startTime ?? '').localeCompare(a.startTime ?? '') ||
      b.createdAt.localeCompare(a.createdAt),
  );
}

/* ---------- Time series ---------- */

export interface BucketPoint {
  key: string;
  label: string;
  count: number;
  hours: number;
  distanceKm: number;
}

/** Per day (ranges ≤ 45 days) or per week, gaps included. */
export function bucketSeries(list: CardioActivity[], range: DateRange): BucketPoint[] {
  const byWeek = daysBetween(range.from, range.to) > 45;
  const buckets = new Map<string, BucketPoint>();
  const end = parseISODate(range.to);
  let cursor = byWeek ? startOfWeek(parseISODate(range.from)) : parseISODate(range.from);
  while (cursor <= end) {
    const key = toISODate(cursor);
    buckets.set(key, { key, label: byWeek ? `Sem. ${formatShortDate(cursor)}` : formatShortDate(cursor), count: 0, hours: 0, distanceKm: 0 });
    cursor = addDays(cursor, byWeek ? 7 : 1);
  }
  for (const a of inRange(list, range)) {
    const key = byWeek ? toISODate(startOfWeek(parseISODate(a.date))) : a.date;
    const bucket = buckets.get(key);
    if (!bucket) continue;
    bucket.count += 1;
    bucket.hours += a.durationSeconds / 3600;
    bucket.distanceKm += a.distanceKm ?? 0;
  }
  return [...buckets.values()];
}

/** The last `weeks` weeks (current week included), one point per week. */
export function lastWeeksRange(weeks: number, today = new Date()): DateRange {
  const start = addDays(startOfWeek(today), -7 * (weeks - 1));
  return { from: toISODate(start), to: toISODate(addDays(startOfWeek(today), 6)) };
}

export function weeklySeries(list: CardioActivity[], weeks: number): BucketPoint[] {
  const range = lastWeeksRange(weeks);
  // Force weekly buckets even for short spans
  const points: BucketPoint[] = [];
  let cursor = parseISODate(range.from);
  for (let i = 0; i < weeks; i++) {
    const from = toISODate(cursor);
    const to = toISODate(addDays(cursor, 6));
    const t = totalsOf(inRange(list, { from, to }));
    points.push({ key: from, label: formatShortDate(cursor), count: t.count, hours: t.durationSeconds / 3600, distanceKm: t.distanceKm });
    cursor = addDays(cursor, 7);
  }
  return points;
}

export interface MetricPoint {
  key: string;
  label: string;
  value: number;
  caption?: string;
}

/** Pace (seconds per `perKm`) of each activity of a sport with a distance, oldest first. */
export function paceSeries(list: CardioActivity[], sportId: CardioSportId, perKm = 1): MetricPoint[] {
  return [...list]
    .filter((a) => a.sportId === sportId && a.distanceKm)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.startTime ?? '').localeCompare(b.startTime ?? ''))
    .map((a) => ({
      key: a.id,
      label: formatShortDate(parseISODate(a.date)),
      value: paceSeconds(a, perKm)!,
      caption: formatDistance(a.distanceKm!),
    }));
}

/** Average speed (km/h) of each activity of a sport with a distance, oldest first. */
export function speedSeries(list: CardioActivity[], sportId: CardioSportId): MetricPoint[] {
  return [...list]
    .filter((a) => a.sportId === sportId && a.distanceKm)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.startTime ?? '').localeCompare(b.startTime ?? ''))
    .map((a) => ({
      key: a.id,
      label: formatShortDate(parseISODate(a.date)),
      value: speedKmh(a)!,
      caption: formatDistance(a.distanceKm!),
    }));
}

/* ---------- Sports distribution ---------- */

export interface SportShare {
  sportId: CardioSportId;
  count: number;
  durationSeconds: number;
  distanceKm: number;
  /** Share of the total duration, 0–1. */
  share: number;
}

export function sportDistribution(list: CardioActivity[]): SportShare[] {
  const total = list.reduce((s, a) => s + a.durationSeconds, 0);
  return CARDIO_SPORTS.map((sport) => {
    const t = totalsOf(list.filter((a) => a.sportId === sport.id));
    return { sportId: sport.id, count: t.count, durationSeconds: t.durationSeconds, distanceKm: t.distanceKm, share: total ? t.durationSeconds / total : 0 };
  })
    .filter((s) => s.count > 0)
    .sort((a, b) => b.durationSeconds - a.durationSeconds);
}

/* ---------- Personal records ---------- */

export interface CardioRecord {
  id: string;
  title: string;
  value: string;
  detail: string;
  activityId: string;
  sportId: CardioSportId;
}

/** Standard running distances. A run counts for a distance when it is between d and d + 10 %. */
const RUN_TARGETS: ReadonlyArray<{ km: number; label: string }> = [
  { km: 5, label: '5 km' },
  { km: 10, label: '10 km' },
  { km: 21.0975, label: 'Semi-marathon' },
  { km: 42.195, label: 'Marathon' },
];

const when = (a: CardioActivity) => formatShortDate(parseISODate(a.date));

/**
 * Best performances. Only comparable data is compared:
 * distances within the same sport, running paces on similar distances,
 * cycling speeds on rides of at least 10 km.
 */
export function computeRecords(list: CardioActivity[]): CardioRecord[] {
  const records: CardioRecord[] = [];

  const longest = [...list].sort((a, b) => b.durationSeconds - a.durationSeconds)[0];
  if (longest) {
    records.push({
      id: 'longest-duration',
      title: 'Plus longue activité',
      value: formatClock(longest.durationSeconds),
      detail: `${getCardioSport(longest.sportId).label} · ${when(longest)}`,
      activityId: longest.id,
      sportId: longest.sportId,
    });
  }

  for (const sport of CARDIO_SPORTS.filter((s) => s.tracksDistance)) {
    const best = list.filter((a) => a.sportId === sport.id && a.distanceKm).sort((a, b) => b.distanceKm! - a.distanceKm!)[0];
    if (best) {
      records.push({
        id: `distance-${sport.id}`,
        title: `Plus longue distance · ${sport.label}`,
        value: formatDistance(best.distanceKm!),
        detail: `${formatClock(best.durationSeconds)} · ${when(best)}`,
        activityId: best.id,
        sportId: sport.id,
      });
    }
  }

  const runs = list.filter((a) => a.sportId === 'running' && a.distanceKm);
  for (const target of RUN_TARGETS) {
    const eligible = runs.filter((a) => a.distanceKm! >= target.km && a.distanceKm! <= target.km * 1.1);
    const best = eligible.sort((a, b) => paceSeconds(a)! - paceSeconds(b)!)[0];
    if (best) {
      records.push({
        id: `run-${target.km}`,
        title: `Course la plus rapide · ${target.label}`,
        value: formatPace(paceSeconds(best)!),
        detail: `${formatClock(best.durationSeconds)} pour ${formatDistance(best.distanceKm!)} · ${when(best)}`,
        activityId: best.id,
        sportId: 'running',
      });
    }
  }

  const rides = list.filter((a) => a.sportId === 'cycling' && (a.distanceKm ?? 0) >= 10);
  const fastestRide = rides.sort((a, b) => speedKmh(b)! - speedKmh(a)!)[0];
  if (fastestRide) {
    records.push({
      id: 'cycling-speed',
      title: 'Vélo le plus rapide (≥ 10 km)',
      value: formatSpeed(speedKmh(fastestRide)!),
      detail: `${formatDistance(fastestRide.distanceKm!)} · ${when(fastestRide)}`,
      activityId: fastestRide.id,
      sportId: 'cycling',
    });
  }

  return records;
}
