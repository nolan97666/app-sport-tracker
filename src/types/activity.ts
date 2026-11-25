import type { LucideIcon } from 'lucide-react';
import type { SectionId } from './navigation';

/** A kind of free activity (football, tennis…). Declared in data/activityTypes.ts. */
export interface ActivityType {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Shows the distance field in the form. */
  tracksDistance: boolean;
}

export type ActivityIntensity = 'low' | 'moderate' | 'high';

export interface FreeActivity {
  id: string;
  typeId: string;
  /** Free name, used with the "other" type. */
  customName: string | null;
  date: string;
  durationMinutes: number | null;
  distanceKm: number | null;
  intensity: ActivityIntensity | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Normalized activity shown in the dashboard day recap.
 * Every module converts its own records into this shape.
 */
export interface DayActivity {
  id: string;
  sectionId: SectionId;
  title: string;
  /** Sport / category label, e.g. "Musculation", "Tennis". */
  kindLabel: string;
  icon: LucideIcon;
  durationMinutes: number | null;
  highlights: string[];
  href: string;
}
