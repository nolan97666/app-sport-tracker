import type { ModulePreview } from '../../types/dashboard';

/**
 * ⚠️ EXAMPLE DATA ONLY — for modules that are not built yet (Boxe, Cardio).
 * Shown with an "Exemple" badge. Remove an entry once its module provides real data.
 */
export const SAMPLE_MODULE_PREVIEWS: readonly ModulePreview[] = [
  {
    sectionId: 'boxing',
    value: '12',
    unit: 'rounds',
    caption: 'Cette semaine',
    visual: { kind: 'week', activeDays: [false, true, false, false, true, false, false] },
    isSample: true,
  },
  {
    sectionId: 'cardio',
    value: '18,4',
    unit: 'km',
    caption: 'Parcourus cette semaine',
    visual: { kind: 'bars', values: [3.2, 0, 5.1, 0, 4, 6.1, 0] },
    isSample: true,
  },
];
