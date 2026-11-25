import { Dialog } from '../../../components/ui/Dialog';
import { useExerciseCatalog } from '../../../hooks/data/useStrengthData';
import type { Exercise } from '../../../types/exercise';
import { ExerciseBrowser } from './ExerciseBrowser';

interface ExercisePickerDialogProps {
  open: boolean;
  onClose: () => void;
  onPick: (exercise: Exercise) => void;
}

/** Library browser used to add an exercise to a workout. */
export function ExercisePickerDialog({ open, onClose, onPick }: ExercisePickerDialogProps) {
  const { exercises } = useExerciseCatalog();

  return (
    <Dialog open={open} onClose={onClose} title="Ajouter un exercice" size="lg">
      <ExerciseBrowser
        exercises={exercises}
        onSelect={(exercise) => {
          onPick(exercise);
          onClose();
        }}
      />
    </Dialog>
  );
}
