import type { Exercise } from '../../types/exercise';
import { cn } from '../../utils/cn';
import { BodyMap, exerciseIntensities, viewFor } from './BodyMap';

/** Original illustration of an exercise: targeted muscles on a body figure. */
export function ExerciseThumbnail({ exercise, className }: { exercise: Exercise; className?: string }) {
  return (
    <div
      className={cn('flex shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface-raised p-1', className)}
      aria-hidden
    >
      <BodyMap
        views={viewFor(exercise.primaryMuscle)}
        intensities={exerciseIntensities(exercise.primaryMuscle, exercise.secondaryMuscles)}
        className="h-full w-full"
      />
    </div>
  );
}
