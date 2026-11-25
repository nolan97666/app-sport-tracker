export type MeasurementKey =
  | 'waist'
  | 'neck'
  | 'shoulders'
  | 'chest'
  | 'arms'
  | 'bicepsLeft'
  | 'bicepsRight'
  | 'forearmLeft'
  | 'forearmRight'
  | 'hips'
  | 'thigh'
  | 'calf'
  | 'abdomen';

/** Any metric that can be charted: weight, body fat or a circumference. */
export type BodyMetricKey = 'weight' | 'bodyFat' | MeasurementKey;

export interface MeasurementEntry {
  id: string;
  date: string;
  weightKg: number | null;
  bodyFatPercent: number | null;
  /** Circumferences in centimeters; missing keys were not measured. */
  measurements: Partial<Record<MeasurementKey, number>>;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressPhoto {
  id: string;
  entryId: string;
  /** Copied from the entry, to sort/compare photos by date. */
  date: string;
  blob: Blob;
  createdAt: string;
}
