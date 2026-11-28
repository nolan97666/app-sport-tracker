import type { LucideIcon } from 'lucide-react';

export type CardioSportId =
  | 'running'
  | 'walking'
  | 'hiking'
  | 'cycling'
  | 'indoor-cycling'
  | 'swimming'
  | 'football'
  | 'basketball'
  | 'tennis'
  | 'badminton'
  | 'jump-rope'
  | 'elliptical'
  | 'rowing'
  | 'other';

/**
 * Main performance indicator of a sport.
 * `pace` = time per `perKm` kilometres (1 km for running, 0.1 km for swimming, 0.5 km for rowing).
 */
export type CardioMetric = { kind: 'pace'; perKm: number; unitLabel: string } | { kind: 'speed' } | null;

/** MET model: a base value, refined by average speed when the distance is known. */
export interface MetModel {
  base: number;
  /** [upper bound of the speed range in km/h, MET], ascending. */
  bySpeed?: ReadonlyArray<readonly [number, number]>;
}

export interface CardioSport {
  id: CardioSportId;
  label: string;
  icon: LucideIcon;
  /** `null`: no reliable MET value, calories cannot be estimated. */
  met: MetModel | null;
  /** Whether the distance field is shown (always optional). */
  tracksDistance: boolean;
  metric: CardioMetric;
}

/* ---------- Future GPS recording (not implemented yet) ---------- */

/** How an activity was recorded. Only `manual` exists today. */
export type ActivitySource = 'manual' | 'gps';

export interface GpsPoint {
  lat: number;
  lng: number;
  /** Epoch milliseconds. */
  timestamp: number;
  altitude?: number;
  accuracy?: number;
}

/** Recorded route of a GPS activity. Always `null` for manual activities. */
export interface GpsTrack {
  points: GpsPoint[];
}

/* ---------- Stored activity ---------- */

export type CaloriesMode = 'estimated' | 'manual';

export interface CardioActivity {
  id: string;
  sportId: CardioSportId;
  /** Custom name; the sport label is shown when empty. */
  name: string | null;
  /** Local calendar day, "YYYY-MM-DD". */
  date: string;
  /** "HH:MM", optional. */
  startTime: string | null;
  durationSeconds: number;
  distanceKm: number | null;
  /** Estimated (MET) or entered by hand. `null` when unknown. Never a measurement. */
  calories: number | null;
  caloriesMode: CaloriesMode | null;
  notes: string;
  source: ActivitySource;
  track: GpsTrack | null;
  createdAt: string;
  updatedAt: string;
}
