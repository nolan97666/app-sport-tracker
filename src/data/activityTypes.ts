import {
  CircleDashed,
  Footprints,
  Goal,
  Mountain,
  MountainSnow,
  PersonStanding,
  Sailboat,
  Sparkle,
  Swords,
  Volleyball,
  Waves,
} from 'lucide-react';
import type { ActivityIntensity, ActivityType } from '../types/activity';

/**
 * Free activity types.
 * To add a sport: append an entry with a new, stable `id` (ids are stored with each activity).
 */
export const ACTIVITY_TYPES: readonly ActivityType[] = [
  { id: 'football', label: 'Football', icon: Goal, tracksDistance: false },
  { id: 'basketball', label: 'Basketball', icon: Volleyball, tracksDistance: false },
  { id: 'tennis', label: 'Tennis', icon: CircleDashed, tracksDistance: false },
  { id: 'badminton', label: 'Badminton', icon: Sparkle, tracksDistance: false },
  { id: 'padel', label: 'Padel', icon: CircleDashed, tracksDistance: false },
  { id: 'volleyball', label: 'Volleyball', icon: Volleyball, tracksDistance: false },
  { id: 'hiking', label: 'Randonnée', icon: Mountain, tracksDistance: true },
  { id: 'climbing', label: 'Escalade', icon: MountainSnow, tracksDistance: false },
  { id: 'swimming', label: 'Natation', icon: Waves, tracksDistance: true },
  { id: 'martial-arts', label: 'Arts martiaux', icon: Swords, tracksDistance: false },
  { id: 'yoga', label: 'Yoga / mobilité', icon: PersonStanding, tracksDistance: false },
  { id: 'water-sports', label: 'Sports nautiques', icon: Sailboat, tracksDistance: false },
  { id: 'other', label: 'Autre activité', icon: Footprints, tracksDistance: true },
];

const FALLBACK = ACTIVITY_TYPES[ACTIVITY_TYPES.length - 1]!;

export function getActivityType(id: string): ActivityType {
  return ACTIVITY_TYPES.find((type) => type.id === id) ?? FALLBACK;
}

export const INTENSITY_LABELS: Record<ActivityIntensity, string> = {
  low: 'Légère',
  moderate: 'Modérée',
  high: 'Intense',
};
