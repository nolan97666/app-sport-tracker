import type { LucideIcon } from 'lucide-react';

/** Identifiers of the main sections of the application. */
export type SectionId =
  | 'dashboard'
  | 'nutrition'
  | 'strength'
  | 'boxing'
  | 'cardio'
  | 'free'
  | 'progress'
  | 'settings';

export interface NavItem {
  id: SectionId;
  label: string;
  path: string;
  icon: LucideIcon;
  /** Short description, reused by page headers and dashboard cards. */
  description: string;
  /** Shown directly in the mobile tab bar (others go into the "Plus" sheet). */
  mobilePrimary: boolean;
}
