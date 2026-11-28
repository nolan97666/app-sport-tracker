import { CircleHelp, Dumbbell, HandFist, Leaf, Users, type LucideIcon } from 'lucide-react';
import type { BoxingIntensity, BoxingSessionType } from '../types/boxing';

/**
 * Types of boxing fitness sessions.
 * To add one: append an entry with a new, stable `id` and extend `BoxingSessionType`.
 */
export const BOXING_TYPES: ReadonlyArray<{ id: BoxingSessionType; label: string; short: string; icon: LucideIcon }> = [
  { id: 'cardio-boxing', label: 'Cardio-boxe sans contact', short: 'Cardio-boxe', icon: HandFist },
  { id: 'conditioning', label: 'Préparation physique générale', short: 'Prépa physique', icon: Dumbbell },
  { id: 'class', label: 'Cours encadré', short: 'Cours encadré', icon: Users },
  { id: 'mobility', label: 'Mobilité et récupération', short: 'Mobilité', icon: Leaf },
  { id: 'other', label: 'Autre', short: 'Autre', icon: CircleHelp },
];

export function getBoxingType(id: BoxingSessionType) {
  return BOXING_TYPES.find((t) => t.id === id) ?? BOXING_TYPES[BOXING_TYPES.length - 1]!;
}

export const INTENSITY_LEVELS: ReadonlyArray<{ value: BoxingIntensity; label: string }> = [
  { value: 1, label: 'Très légère' },
  { value: 2, label: 'Légère' },
  { value: 3, label: 'Modérée' },
  { value: 4, label: 'Soutenue' },
  { value: 5, label: 'Très intense' },
];

export function intensityLabel(value: number): string {
  return INTENSITY_LEVELS.find((l) => l.value === value)?.label ?? '';
}
