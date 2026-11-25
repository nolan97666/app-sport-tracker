import { MUSCLE_GROUPS } from '../../data/exercises/labels';
import type { Exercise, MuscleGroup } from '../../types/exercise';
import type { Workout } from '../../types/workout';
import {
  addDays,
  daysBetween,
  formatShortDate,
  parseISODate,
  startOfWeek,
  toISODate,
} from '../../utils/date';
import { getExerciseHistory, isWorkingSet, setVolume, summarizeSets } from './performance';

/** Inclusive range of ISO days. */
export interface DateRange {
  from: string;
  to: string;
}

export function workoutsInRange(workouts: Workout[], range: DateRange): Workout[] {
  return workouts.filter(
    (w) => w.status === 'completed' && w.date >= range.from && w.date <= range.to,
  );
}

/** Range of the same length right before the given one. */
export function previousRange(range: DateRange): DateRange {
  const length = daysBetween(range.from, range.to);
  const from = parseISODate(range.from);
  return { from: toISODate(addDays(from, -length)), to: toISODate(addDays(from, -1)) };
}

export interface PeriodSummary {
  sessions: number;
  sets: number;
  volume: number;
  reps: number;
  exercises: number;
  durationMinutes: number;
  /** Average sessions per week over the range. */
  sessionsPerWeek: number;
}

export function summarizePeriod(workouts: Workout[], range: DateRange): PeriodSummary {
  const list = workoutsInRange(workouts, range);
  const exerciseIds = new Set<string>();
  let sets = 0;
  let volume = 0;
  let reps = 0;

  for (const workout of list) {
    for (const exercise of workout.exercises) {
      const working = exercise.sets.filter(isWorkingSet);
      if (working.length) exerciseIds.add(exercise.exerciseId);
      sets += working.length;
      reps += working.reduce((sum, s) => sum + (s.reps ?? 0), 0);
      volume += working.reduce((sum, s) => sum + setVolume(s), 0);
    }
  }

  const weeks = daysBetween(range.from, range.to) / 7;
  return {
    sessions: list.length,
    sets,
    volume,
    reps,
    exercises: exerciseIds.size,
    durationMinutes: list.reduce((sum, w) => sum + (w.durationMinutes ?? 0), 0),
    sessionsPerWeek: weeks > 0 ? list.length / weeks : 0,
  };
}

export interface ExerciseUsage {
  exerciseId: string;
  sessions: number;
  sets: number;
  volume: number;
  /**
   * Change between the first and last session of the period, in %
   * (estimated 1RM when loaded, best reps otherwise). Null with fewer than 2 sessions.
   */
  evolution: number | null;
}

/** Exercises of the period ranked by number of sessions, then sets. */
export function rankExercises(workouts: Workout[], range: DateRange): ExerciseUsage[] {
  const list = workoutsInRange(workouts, range);
  const ids = new Set(list.flatMap((w) => w.exercises.map((e) => e.exerciseId)));

  const usages: ExerciseUsage[] = [];
  for (const exerciseId of ids) {
    const sessions = getExerciseHistory(list, exerciseId);
    if (!sessions.length) continue;
    const first = sessions[0]!;
    const last = sessions[sessions.length - 1]!;
    const metric = (s: typeof first) => (s.bestOneRepMax > 0 ? s.bestOneRepMax : s.bestReps);
    const base = metric(first);
    usages.push({
      exerciseId,
      sessions: sessions.length,
      sets: sessions.reduce((sum, s) => sum + s.workingSets.length, 0),
      volume: sessions.reduce((sum, s) => sum + s.volume, 0),
      evolution: sessions.length >= 2 && base > 0 ? ((metric(last) - base) / base) * 100 : null,
    });
  }
  return usages.sort((a, b) => b.sessions - a.sessions || b.sets - a.sets);
}

export interface MuscleSets {
  muscle: MuscleGroup;
  /** Working sets where the muscle is the primary target. */
  primary: number;
  /** Working sets where the muscle is a secondary target. */
  secondary: number;
  /** primary + secondary × SECONDARY_WEIGHT */
  weighted: number;
  /** Share of the weighted total, 0–1. */
  share: number;
}

/** A set counts fully for the primary muscle and half for each secondary muscle. */
export const SECONDARY_WEIGHT = 0.5;

export function muscleDistribution(
  workouts: Workout[],
  range: DateRange,
  getExercise: (id: string) => Exercise | undefined,
): MuscleSets[] {
  const counts = new Map<MuscleGroup, { primary: number; secondary: number }>(
    MUSCLE_GROUPS.map((m) => [m, { primary: 0, secondary: 0 }]),
  );

  for (const workout of workoutsInRange(workouts, range)) {
    for (const entry of workout.exercises) {
      const exercise = getExercise(entry.exerciseId);
      if (!exercise) continue;
      const sets = entry.sets.filter(isWorkingSet).length;
      if (!sets) continue;
      counts.get(exercise.primaryMuscle)!.primary += sets;
      for (const muscle of exercise.secondaryMuscles) {
        if (muscle !== exercise.primaryMuscle) counts.get(muscle)!.secondary += sets;
      }
    }
  }

  const rows = MUSCLE_GROUPS.map((muscle) => {
    const { primary, secondary } = counts.get(muscle)!;
    return { muscle, primary, secondary, weighted: primary + secondary * SECONDARY_WEIGHT, share: 0 };
  });
  const total = rows.reduce((sum, r) => sum + r.weighted, 0);
  return rows
    .map((r) => ({ ...r, share: total > 0 ? r.weighted / total : 0 }))
    .sort((a, b) => b.weighted - a.weighted);
}

export interface VolumePoint {
  key: string;
  label: string;
  volume: number;
  sets: number;
  sessions: number;
}

/** Volume per day (ranges ≤ 45 days) or per week (longer ranges), gaps included. */
export function volumeSeries(workouts: Workout[], range: DateRange): VolumePoint[] {
  const list = workoutsInRange(workouts, range);
  const byWeek = daysBetween(range.from, range.to) > 45;
  const buckets = new Map<string, VolumePoint>();

  const end = parseISODate(range.to);
  let cursor = byWeek ? startOfWeek(parseISODate(range.from)) : parseISODate(range.from);
  while (cursor <= end) {
    const key = toISODate(cursor);
    const label = byWeek ? `Sem. ${formatShortDate(cursor)}` : formatShortDate(cursor);
    buckets.set(key, { key, label, volume: 0, sets: 0, sessions: 0 });
    cursor = addDays(cursor, byWeek ? 7 : 1);
  }

  for (const workout of list) {
    const key = byWeek ? toISODate(startOfWeek(parseISODate(workout.date))) : workout.date;
    const bucket = buckets.get(key);
    if (!bucket) continue;
    const summary = summarizeSets(workout.exercises.flatMap((e) => e.sets));
    bucket.volume += summary.volume;
    bucket.sets += summary.workingSets.length;
    bucket.sessions += 1;
  }
  return [...buckets.values()];
}

/** Workout-level summary used by lists, calendars and the dashboard. */
export function summarizeWorkout(workout: Workout) {
  const summary = summarizeSets(workout.exercises.flatMap((e) => e.sets));
  return {
    exercises: workout.exercises.length,
    sets: summary.workingSets.length,
    volume: summary.volume,
  };
}
