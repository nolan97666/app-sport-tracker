export type BoxingSessionType = 'cardio-boxing' | 'conditioning' | 'class' | 'mobility' | 'other';

/** Perceived intensity, 1 (very light) to 5 (very hard). */
export type BoxingIntensity = 1 | 2 | 3 | 4 | 5;

/** A boxing fitness session, logged after it was done. */
export interface BoxingSession {
  id: string;
  /** Local calendar day, "YYYY-MM-DD". Several sessions can share a day. */
  date: string;
  type: BoxingSessionType;
  durationMinutes: number;
  intensity: BoxingIntensity;
  comment: string;
  createdAt: string;
  updatedAt: string;
}
