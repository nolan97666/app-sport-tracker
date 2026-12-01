import { Dumbbell, HandFist, HeartPulse, Play, Ruler, Utensils, Volleyball, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog } from '../components/ui/Dialog';
import { useInProgressWorkout } from '../hooks/data/useStrengthData';

/** "+" of the tab bar: everything that can be logged, one tap away. */
export function QuickAddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const workout = useInProgressWorkout();

  const actions: Array<{ label: string; icon: LucideIcon; to: string }> = [
    { label: 'Repas', icon: Utensils, to: '/nutrition/ajouter' },
    workout
      ? { label: 'Reprendre', icon: Play, to: `/musculation/seances/${workout.id}/edition` }
      : { label: 'Musculation', icon: Dumbbell, to: '/musculation?nouvelle=1' },
    { label: 'Cardio', icon: HeartPulse, to: '/cardio/enregistrer' },
    { label: 'Boxe', icon: HandFist, to: '/boxe/nouvelle' },
    { label: 'Activité libre', icon: Volleyball, to: '/activite-libre?nouvelle=1' },
    { label: 'Mesures', icon: Ruler, to: '/progression/nouvelle' },
  ];

  return (
    <Dialog open={open} onClose={onClose} title="Ajouter">
      <div className="grid grid-cols-3 gap-2.5 pt-1">
        {actions.map(({ label, icon: Icon, to }) => (
          <Link
            key={to}
            to={to}
            onClick={onClose}
            className="glass-subtle flex aspect-square flex-col items-center justify-center gap-2.5 rounded-[24px] text-[14px] font-medium transition-[transform,opacity] duration-200 ease-apple active:scale-95"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Icon className="size-6" strokeWidth={1.75} aria-hidden />
            </span>
            {label}
          </Link>
        ))}
      </div>
    </Dialog>
  );
}
