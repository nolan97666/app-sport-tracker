import { LOAD_INCREMENT } from '../../data/exercises/labels';
import type { Equipment } from '../../types/exercise';
import type { RepRange } from '../../types/workout';
import { formatNumber } from '../../utils/format';
import type { ExerciseSession } from './performance';

/**
 * Double progression:
 *  1. At constant load, add reps until every working set reaches the top of the range.
 *  2. Once all sets reach the top with a controlled effort (RPE ≤ 9 when entered),
 *     suggest a small load increase and restart from the bottom of the range.
 *
 * Suggestions are indicative only: they never modify recorded values.
 */

export type AdviceTone = 'increase' | 'reps' | 'hold' | 'info';

export interface ProgressionAdvice {
  tone: AdviceTone;
  title: string;
  detail: string;
}

/** Highest RPE considered "controlled execution". */
const CONTROLLED_RPE = 9;

const kg = (value: number) => `${formatNumber(value, 2)} kg`;

export function getProgressionAdvice(
  previous: ExerciseSession | null,
  repRange: RepRange | null,
  equipment: Equipment,
): ProgressionAdvice | null {
  if (!repRange) return null;
  const { min, max } = repRange;
  const range = `${min}–${max} reps`;

  if (!previous) {
    return {
      tone: 'info',
      title: 'Première séance sur cet exercice',
      detail: `Choisissez une charge qui vous permet de réaliser ${range} avec une bonne exécution.`,
    };
  }

  // Working load = heaviest load of the last session; reps are judged on the sets done at that load
  const load = previous.maxWeight;
  const topSets = previous.workingSets.filter((s) => (s.weight ?? 0) === load);
  const reps = topSets.map((s) => s.reps ?? 0);
  const repsLabel = reps.join(', ');
  const isBodyweight = load === 0;
  const loadLabel = isBodyweight ? 'au poids du corps' : `à ${kg(load)}`;

  const allAtTop = reps.every((r) => r >= max);
  const anyBelow = reps.some((r) => r < min);
  const rpes = topSets.map((s) => s.rpe).filter((r): r is number => r !== null);
  const highEffort = rpes.some((r) => r > CONTROLLED_RPE);

  if (allAtTop && highEffort) {
    return {
      tone: 'hold',
      title: `Haut de fourchette atteint ${loadLabel}`,
      detail: `Dernière séance : ${repsLabel} reps, mais avec un effort très élevé (RPE ${Math.max(...rpes)}). Vous pouvez consolider cette charge avant de l’augmenter.`,
    };
  }

  if (allAtTop) {
    const increment = LOAD_INCREMENT[equipment];
    if (isBodyweight || increment === 0) {
      return {
        tone: 'increase',
        title: `Toutes les séries ont atteint ${max} reps`,
        detail: 'Vous pouvez envisager d’ajouter une charge légère ou une variante plus difficile.',
      };
    }
    return {
      tone: 'increase',
      title: `Suggestion : ${kg(load + increment)}`,
      detail: `Toutes les séries ont atteint ${max} reps ${loadLabel} (${repsLabel}). Vous pouvez envisager +${kg(increment)} et viser ${min} reps.`,
    };
  }

  if (anyBelow) {
    return {
      tone: 'hold',
      title: `Sous la fourchette ${loadLabel}`,
      detail: `Dernière séance : ${repsLabel} reps. Vous pouvez conserver cette charge (ou l’alléger) pour revenir dans la fourchette ${range}.`,
    };
  }

  return {
    tone: 'reps',
    title: `Gardez ${isBodyweight ? 'le même exercice' : kg(load)} et ajoutez des reps`,
    detail: `Dernière séance : ${repsLabel} reps. Objectif : +1 rep sur les séries sous ${max}.`,
  };
}
