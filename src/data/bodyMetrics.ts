import type { BodyMetricKey, MeasurementEntry, MeasurementKey } from '../types/measurement';

export interface BodyMetric {
  key: BodyMetricKey;
  label: string;
  unit: string;
}

/** Circumferences, in the order of the entry form. */
export const MEASUREMENT_FIELDS: ReadonlyArray<{ key: MeasurementKey; label: string }> = [
  { key: 'neck', label: 'Tour de cou' },
  { key: 'shoulders', label: 'Tour d’épaules' },
  { key: 'chest', label: 'Tour de poitrine' },
  { key: 'arms', label: 'Tour de bras' },
  { key: 'bicepsLeft', label: 'Biceps gauche' },
  { key: 'bicepsRight', label: 'Biceps droit' },
  { key: 'forearmLeft', label: 'Avant-bras gauche' },
  { key: 'forearmRight', label: 'Avant-bras droit' },
  { key: 'waist', label: 'Tour de taille' },
  { key: 'abdomen', label: 'Tour d’abdomen' },
  { key: 'hips', label: 'Tour de hanches' },
  { key: 'thigh', label: 'Tour de cuisse' },
  { key: 'calf', label: 'Tour de mollet' },
];

export const BODY_METRICS: readonly BodyMetric[] = [
  { key: 'weight', label: 'Poids', unit: 'kg' },
  { key: 'bodyFat', label: 'Masse grasse', unit: '%' },
  ...MEASUREMENT_FIELDS.map((field) => ({ ...field, unit: 'cm' })),
];

export function getBodyMetric(key: BodyMetricKey): BodyMetric {
  return BODY_METRICS.find((metric) => metric.key === key) ?? BODY_METRICS[0]!;
}

/** Value of a metric in an entry, or null when it was not measured. */
export function readMetric(entry: MeasurementEntry, key: BodyMetricKey): number | null {
  if (key === 'weight') return entry.weightKg;
  if (key === 'bodyFat') return entry.bodyFatPercent;
  return entry.measurements[key] ?? null;
}
