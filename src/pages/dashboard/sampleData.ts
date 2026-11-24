import type { ModulePreview } from '../../types/dashboard';

/**
 * ⚠️ EXAMPLE DATA ONLY.
 * Hard-coded values used to preview the dashboard layout.
 * To be replaced by real data once each module is built.
 */
export const SAMPLE_MODULE_PREVIEWS: readonly ModulePreview[] = [
  {
    sectionId: 'nutrition',
    value: '1 600',
    unit: 'kcal',
    caption: "Consommées aujourd'hui, sur un objectif de 2 400 kcal",
    visual: { kind: 'progress', ratio: 0.68 },
  },
  {
    sectionId: 'strength',
    value: '3',
    unit: 'séances',
    caption: 'Cette semaine',
    visual: { kind: 'week', activeDays: [true, false, true, false, true, false, false] },
  },
  {
    sectionId: 'boxing',
    value: '12',
    unit: 'rounds',
    caption: 'Cette semaine',
    visual: { kind: 'week', activeDays: [false, true, false, false, true, false, false] },
  },
  {
    sectionId: 'cardio',
    value: '18,4',
    unit: 'km',
    caption: 'Parcourus cette semaine',
    visual: { kind: 'bars', values: [3.2, 0, 5.1, 0, 4, 6.1, 0] },
  },
  {
    sectionId: 'progress',
    value: '+4',
    unit: '%',
    caption: "Volume d'entraînement sur 30 jours",
    visual: { kind: 'bars', values: [4, 5, 4.5, 6, 5.5, 7, 7.5] },
  },
];
