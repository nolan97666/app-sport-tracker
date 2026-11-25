import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button';
import { Dialog } from '../../../components/ui/Dialog';
import { Field, TextInput } from '../../../components/ui/Field';
import { startWorkout } from '../../../services/workoutService';
import { cn } from '../../../utils/cn';

const SUGGESTIONS = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full Body'];

/** Names a new empty workout and opens the editor. */
export function NewWorkoutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [name, setName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const create = async () => {
    if (!name.trim() || isSaving) return;
    setIsSaving(true);
    const workout = await startWorkout(name);
    navigate(`/musculation/seances/${workout.id}/edition`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nouvelle séance"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="accent" onClick={create} disabled={!name.trim() || isSaving}>
            Commencer
          </Button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void create();
        }}
        className="flex flex-col gap-4"
      >
        <Field label="Nom de la séance">
          <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Push" autoFocus maxLength={60} />
        </Field>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setName(suggestion)}
              className={cn(
                'h-8 rounded-full px-3.5 text-[13px] font-medium transition-colors',
                name === suggestion ? 'bg-fg text-canvas' : 'bg-white/[0.06] text-muted hover:text-fg',
              )}
            >
              {suggestion}
            </button>
          ))}
        </div>
      </form>
    </Dialog>
  );
}
