import type { GpsPoint, GpsTrack } from '../../types/cardio';

/**
 * Groundwork for the future GPS recording (not used yet: every activity is entered by hand).
 * When live tracking is added, a recorder will collect `GpsPoint`s (Geolocation API),
 * store them in `CardioActivity.track` with `source: 'gps'`, and derive distance and
 * duration with these functions — the rest of the module (pace, speed, stats, calories)
 * already works from `distanceKm` and `durationSeconds`.
 */

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance between two points (haversine). */
export function haversineKm(a: Pick<GpsPoint, 'lat' | 'lng'>, b: Pick<GpsPoint, 'lat' | 'lng'>): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Total distance of a recorded track. */
export function trackDistanceKm(track: GpsTrack): number {
  let total = 0;
  for (let i = 1; i < track.points.length; i++) total += haversineKm(track.points[i - 1]!, track.points[i]!);
  return total;
}

/** Elapsed time between the first and last point. */
export function trackDurationSeconds(track: GpsTrack): number {
  const { points } = track;
  if (points.length < 2) return 0;
  return (points[points.length - 1]!.timestamp - points[0]!.timestamp) / 1000;
}
