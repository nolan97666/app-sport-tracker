import { useMemo } from 'react';
import { readMetric } from '../../data/bodyMetrics';
import { useDailyNutrition, useFreeActivities } from '../../hooks/data/useActivityData';
import { useMeasurements } from '../../hooks/data/useBodyData';
import { useCompletedWorkouts } from '../../hooks/data/useStrengthData';
import type { ModulePreview } from '../../types/dashboard';
import type { SectionId } from '../../types/navigation';
import { addDays, formatShortDate, parseISODate, startOfWeek, todayISO, toISODate } from '../../utils/date';
import { formatDuration, formatNumber } from '../../utils/format';
import { SAMPLE_MODULE_PREVIEWS } from './sampleData';
import { totalsOf } from '../../domain/cardio/stats';
import { useCardioActivities } from '../../hooks/data/useCardioData';
import { useBoxingSessions } from '../../hooks/data/useBoxingData';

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
  const cardio = useCardioActivities();
  const boxing = useBoxingSessions();
  const nutrition = useDailyNutrition(todayISO());

  return useMemo(() => {
    const week = currentWeek();
    const inWeek = (date: string) => week.includes(date);

    const weekWorkouts = (workouts ?? []).filter((w) => inWeek(w.date));
    const weekActivities = (activities ?? []).filter((a) => inWeek(a.date));
    const weekCardio = (cardio ?? []).filter((a) => inWeek(a.date));
    const cardioTotals = totalsOf(weekCardio);
    const weekBoxing = (boxing ?? []).filter((s) => inWeek(s.date));
    const boxingMinutes = weekBoxing.reduce((sum, s) => sum + s.durationMinutes, 0);

    const lastWeight = (measurements ?? []).find((e) => readMetric(e, 'weight') !== null);
    const goal = nutrition?.goals?.calories ?? null;
    const calories = nutrition?.totals.calories ?? 0;

    const real: Record<Exclude<SectionId, 'dashboard' | 'settings'>, ModulePreview> = {
      boxing: {
        sectionId: 'boxing',
        value: String(weekBoxing.length),
        unit: weekBoxing.length > 1 ? 'séances' : 'séance',
        caption: `Cette semaine · ${formatDuration(boxingMinutes)}`,
        visual: { kind: 'week', activeDays: week.map((d) => weekBoxing.some((s) => s.date === d)) },
        isSample: false,
      },
      cardio: {
        sectionId: 'cardio',
        value: formatNumber(cardioTotals.distanceKm, 1),
        unit: 'km',
        caption: `Cette semaine · ${cardioTotals.count} activité${cardioTotals.count > 1 ? 's' : ''}`,
        visual: {
          kind: 'bars',
          values: week.map((d) => weekCardio.filter((a) => a.date === d).reduce((s, a) => s + a.durationSeconds / 60, 0)),
        },
        isSample: false,
      },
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
  }, [workouts, activities, measurements, nutrition, cardio, boxing]);
}
