import { getCardioSport } from '../../data/cardioSports';
import type { CardioActivity, CardioSport } from '../../types/cardio';
import { formatNumber } from '../../utils/format';

type Timed = Pick<CardioActivity, 'durationSeconds' | 'distanceKm'>;

/** Average speed in km/h, or null without distance. */
export function speedKmh({ durationSeconds, distanceKm }: Timed): number | null {
  if (!distanceKm || distanceKm <= 0 || durationSeconds <= 0) return null;
  return distanceKm / (durationSeconds / 3600);
}

/** Seconds needed per `perKm` kilometres (pace), or null without distance. */
export function paceSeconds({ durationSeconds, distanceKm }: Timed, perKm = 1): number | null {
  if (!distanceKm || distanceKm <= 0 || durationSeconds <= 0) return null;
  return (durationSeconds / distanceKm) * perKm;
}

/** 3725 → "1:02:05", 1510 → "25:10". */
export function formatClock(totalSeconds: number): string {
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

/** 5400 → "1 h 30", 2700 → "45 min", 95 → "1 min 35 s". */
export function formatDurationLong(totalSeconds: number): string {
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
  if (m > 0 && s < 600 && s % 60) return `${m} min ${s % 60} s`;
  return `${Math.max(m, s > 0 ? 1 : 0)} min`;
}

export function formatDistance(km: number): string {
  return km < 1 ? `${formatNumber(km * 1000, 0)} m` : `${formatNumber(km, 2)} km`;
}

/** Pace as "5:12 /km". */
export function formatPace(seconds: number, unitLabel = '/km'): string {
  const total = Math.round(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')} ${unitLabel}`;
}

const speedFormatter = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Always one decimal: "12,0 km/h". */
export function formatSpeed(kmh: number): string {
  return `${speedFormatter.format(kmh)} km/h`;
}

export interface PerformanceFigure {
  label: string;
  value: string;
}

/**
 * Pace and/or speed relevant for the sport (running: both; cycling: speed…).
 * Empty when the distance is unknown.
 */
export function performanceFigures(activity: Timed, sport: CardioSport): PerformanceFigure[] {
  const speed = speedKmh(activity);
  if (speed === null || !sport.metric) return [];
  if (sport.metric.kind === 'speed') return [{ label: 'Vitesse moyenne', value: formatSpeed(speed) }];
  const pace = paceSeconds(activity, sport.metric.perKm)!;
  const figures = [{ label: 'Allure moyenne', value: formatPace(pace, sport.metric.unitLabel) }];
  if (sport.id === 'running') figures.push({ label: 'Vitesse moyenne', value: formatSpeed(speed) });
  return figures;
}

/** Display title: custom name, or the sport label. */
export function activityTitle(activity: Pick<CardioActivity, 'name' | 'sportId'>): string {
  return activity.name?.trim() || getCardioSport(activity.sportId).label;
}
