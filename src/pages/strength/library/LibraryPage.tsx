import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { useExerciseCatalog } from '../../../hooks/data/useStrengthData';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { ExerciseBrowser } from '../components/ExerciseBrowser';
import { ExerciseFormDialog } from './ExerciseFormDialog';

export function LibraryPage() {
  useDocumentTitle('Bibliothèque d’exercices');
  const { exercises } = useExerciseCatalog();
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Bibliothèque</h2>
          <p className="text-[14px] text-muted">Recherchez un exercice ou créez le vôtre s’il n’existe pas.</p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="size-4" aria-hidden />
          <span className="hidden sm:inline">Créer un exercice</span>
          <span className="sm:hidden">Créer</span>
        </Button>
      </div>

      <ExerciseBrowser exercises={exercises} />

      <ExerciseFormDialog
        open={isCreating}
        onClose={() => setIsCreating(false)}
        onSaved={(id) => navigate(`/musculation/exercices/${id}`)}
      />
    </div>
  );
}
