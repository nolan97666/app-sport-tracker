import {
  Activity,
  Bike,
  Cable,
  CircleDashed,
  Feather,
  Footprints,
  Gauge,
  Goal,
  Mountain,
  Orbit,
  PersonStanding,
  Ship,
  Volleyball,
  Waves,
} from 'lucide-react';
import type { CardioSport, CardioSportId } from '../types/cardio';

const INF = Number.POSITIVE_INFINITY;

/**
 * Cardio sports.
 * MET values: approximations from the Compendium of Physical Activities (Ainsworth et al., 2011).
 * To add a sport: append an entry with a new, stable `id` (ids are stored with each activity)
 * and extend `CardioSportId`.
 */
export const CARDIO_SPORTS: readonly CardioSport[] = [
  {
    id: 'running',
    label: 'Course à pied',
    icon: Footprints,
    met: { base: 9.8, bySpeed: [[8, 8.3], [9.7, 9.8], [11.3, 11], [12.9, 11.8], [14.5, 12.8], [16.1, 14.5], [INF, 16]] },
    tracksDistance: true,
    metric: { kind: 'pace', perKm: 1, unitLabel: '/km' },
  },
  {
    id: 'walking',
    label: 'Marche',
    icon: PersonStanding,
    met: { base: 3.5, bySpeed: [[3.2, 2.8], [4.8, 3.5], [5.6, 4.3], [6.4, 5], [INF, 6.3]] },
    tracksDistance: true,
    metric: { kind: 'pace', perKm: 1, unitLabel: '/km' },
  },
  { id: 'hiking', label: 'Randonnée', icon: Mountain, met: { base: 6 }, tracksDistance: true, metric: { kind: 'speed' } },
  {
    id: 'cycling',
    label: 'Vélo',
    icon: Bike,
    met: { base: 7.5, bySpeed: [[16, 4], [19.2, 6.8], [22.4, 8], [25.6, 10], [30.6, 12], [INF, 15.8]] },
    tracksDistance: true,
    metric: { kind: 'speed' },
  },
  { id: 'indoor-cycling', label: 'Vélo d’appartement', icon: Gauge, met: { base: 6.8 }, tracksDistance: true, metric: { kind: 'speed' } },
  {
    id: 'swimming',
    label: 'Natation',
    icon: Waves,
    met: { base: 7 },
    tracksDistance: true,
    metric: { kind: 'pace', perKm: 0.1, unitLabel: '/100 m' },
  },
  { id: 'football', label: 'Football', icon: Goal, met: { base: 7 }, tracksDistance: false, metric: null },
  { id: 'basketball', label: 'Basketball', icon: Volleyball, met: { base: 6.5 }, tracksDistance: false, metric: null },
  { id: 'tennis', label: 'Tennis', icon: CircleDashed, met: { base: 7.3 }, tracksDistance: false, metric: null },
  { id: 'badminton', label: 'Badminton', icon: Feather, met: { base: 5.5 }, tracksDistance: false, metric: null },
  { id: 'jump-rope', label: 'Corde à sauter', icon: Cable, met: { base: 11.8 }, tracksDistance: false, metric: null },
  { id: 'elliptical', label: 'Elliptique', icon: Orbit, met: { base: 5 }, tracksDistance: true, metric: { kind: 'speed' } },
  {
    id: 'rowing',
    label: 'Rameur',
    icon: Ship,
    met: { base: 7 },
    tracksDistance: true,
    metric: { kind: 'pace', perKm: 0.5, unitLabel: '/500 m' },
  },
  // No reliable MET for an unknown activity: calories must be entered by hand
  { id: 'other', label: 'Autre activité', icon: Activity, met: null, tracksDistance: true, metric: null },
];

const BY_ID = new Map(CARDIO_SPORTS.map((s) => [s.id, s]));

export function getCardioSport(id: CardioSportId | string): CardioSport {
  return BY_ID.get(id as CardioSportId) ?? BY_ID.get('other')!;
}
