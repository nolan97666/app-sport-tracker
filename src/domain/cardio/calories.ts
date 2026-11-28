import type { CardioSport } from '../../types/cardio';
import { speedKmh } from './metrics';

/**
 * Energy expenditure ESTIMATE based on METs (metabolic equivalents):
 *   kcal ≈ MET × body weight (kg) × duration (h)
 * This is an approximation (it ignores fitness level, terrain, heart rate…),
 * never a measurement.
 */

export type CalorieEstimate =
  | { available: true; kcal: number; met: number; weightKg: number; hours: number }
  | { available: false; reason: string };

/** MET of a sport, refined with the average speed when the distance is known. */
export function metFor(sport: CardioSport, speed: number | null): number | null {
  if (!sport.met) return null;
  if (speed !== null && sport.met.bySpeed) {
    const band = sport.met.bySpeed.find(([max]) => speed <= max);
    if (band) return band[1];
  }
  return sport.met.base;
}

export function estimateCalories(params: {
  sport: CardioSport;
  durationSeconds: number;
  distanceKm: number | null;
  weightKg: number | null;
}): CalorieEstimate {
  const { sport, durationSeconds, distanceKm, weightKg } = params;
  if (!sport.met) {
    return { available: false, reason: 'Pas de valeur de référence fiable pour cette activité : saisissez les calories vous-même si vous les connaissez.' };
  }
  if (!weightKg || weightKg <= 0) {
    return { available: false, reason: 'Renseignez votre poids dans Progression pour obtenir une estimation.' };
  }
  if (durationSeconds <= 0) {
    return { available: false, reason: 'Indiquez la durée de l’activité.' };
  }
  const met = metFor(sport, speedKmh({ durationSeconds, distanceKm }))!;
  const hours = durationSeconds / 3600;
  return { available: true, kcal: Math.round(met * weightKg * hours), met, weightKg, hours };
}
