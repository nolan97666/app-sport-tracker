import { useMemo } from 'react';
import { readMetric } from '../../data/bodyMetrics';
import { useDailyNutrition, useFreeActivities } from '../../hooks/data/useActivityData';
import { useMeasurements } from '../../hooks/data/useBodyData';
import { useCompletedWorkouts } from '../../hooks/data/useStrengthData';
import type { ModulePreview } from '../../types/dashboard';
import type { SectionId } from '../../types/navigation';
import { addDays, formatShortDate, parseISODate, startOfWeek, todayISO, toISODate } from '../../utils/date';
import { formatNumber } from '../../utils/format';
import { SAMPLE_MODULE_PREVIEWS } from './sampleData';

/** ISO days of the current week, Monday first. */
function currentWeek(): string[] {
  const start = startOfWeek(new Date());
  return Array.from({ length: 7 }, (_, i) => toISODate(addDays(start, i)));
}

/** Dashboard cards: real data for built modules, example data for the others. */
export function useModulePreviews(): ModulePreview[] {
  const workouts = useCompletedWorkouts();
  const activities = useFreeActivities();
  const measurements = useMeasurements();
  const nutrition = useDailyNutrition(todayISO());

  return useMemo(() => {
    const week = currentWeek();
    const inWeek = (date: string) => week.includes(date);

    const weekWorkouts = (workouts ?? []).filter((w) => inWeek(w.date));
    const weekActivities = (activities ?? []).filter((a) => inWeek(a.date));

    const lastWeight = (measurements ?? []).find((e) => readMetric(e, 'weight') !== null);
    const goal = nutrition?.goals?.calories ?? null;
    const calories = nutrition?.totals.calories ?? 0;

    const real: Record<Exclude<SectionId, 'dashboard' | 'settings' | 'boxing' | 'cardio'>, ModulePreview> = {
      nutrition: {
        sectionId: 'nutrition',
        value: formatNumber(calories, 0),
        unit: 'kcal',
        caption: goal ? `Aujourd’hui, sur un objectif de ${formatNumber(goal, 0)} kcal` : 'Aujourd’hui · objectif non défini',
        visual: goal ? { kind: 'progress', ratio: calories / goal } : { kind: 'none' },
        isSample: false,
      },
      strength: {
        sectionId: 'strength',
        value: String(weekWorkouts.length),
        unit: weekWorkouts.length > 1 ? 'séances' : 'séance',
        caption: 'Cette semaine',
        visual: { kind: 'week', activeDays: week.map((d) => weekWorkouts.some((w) => w.date === d)) },
        isSample: false,
      },
      free: {
        sectionId: 'free',
        value: String(weekActivities.length),
        unit: weekActivities.length > 1 ? 'activités' : 'activité',
        caption: 'Cette semaine',
        visual: { kind: 'week', activeDays: week.map((d) => weekActivities.some((a) => a.date === d)) },
        isSample: false,
      },
      progress: {
        sectionId: 'progress',
        value: lastWeight ? formatNumber(lastWeight.weightKg!, 1) : '—',
        unit: lastWeight ? 'kg' : '',
        caption: lastWeight ? `Dernier poids, le ${formatShortDate(parseISODate(lastWeight.date))}` : 'Aucune mesure enregistrée',
        visual: { kind: 'none' },
        isSample: false,
      },
    };

    const samples = Object.fromEntries(SAMPLE_MODULE_PREVIEWS.map((p) => [p.sectionId, p]));
    const order: SectionId[] = ['strength', 'nutrition', 'free', 'boxing', 'cardio', 'progress'];
    return order.map((id) => (real as Partial<Record<SectionId, ModulePreview>>)[id] ?? samples[id]!).filter(Boolean);
  }, [workouts, activities, measurements, nutrition]);
}
