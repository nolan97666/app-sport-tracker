import { CalendarDays, ChartColumn, Library, ListChecks, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedOutlet } from '../../components/AnimatedOutlet';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { buttonClass } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { useInProgressWorkout } from '../../hooks/data/useStrengthData';
import { useRegisterBack } from '../../navigation/pageChrome';
import { getNavItem } from '../../navigation/navItems';

const TABS: SubNavItem[] = [
  { to: '/musculation', label: 'Mes séances', shortLabel: 'Séances', icon: ListChecks, end: true },
  { to: '/musculation/calendrier', label: 'Calendrier', icon: CalendarDays },
  { to: '/musculation/exercices', label: 'Exercices', icon: Library },
  { to: '/musculation/statistiques', label: 'Statistiques', shortLabel: 'Stats', icon: ChartColumn },
];

/** Shell of the strength module: header, current workout banner, secondary navigation. */
export function StrengthLayout() {
  const section = getNavItem('strength');
  useRegisterBack('/activites');

  return (
    <>
      <PageHeader title={section.label} description={section.description} />
      <InProgressBanner />
      <SubNav items={TABS} label="Navigation Musculation" />
      <AnimatedOutlet />
    </>
  );
}

function InProgressBanner() {
  const workout = useInProgressWorkout();
  if (!workout) return null;

  const started = new Date(workout.startedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return (
    <div className="mb-6 flex items-center gap-4 rounded-card border border-accent/20 bg-accent-soft px-4 py-3.5 sm:px-5">
      <span className="relative flex size-2.5 shrink-0" aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
        <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">Séance en cours · {workout.name}</p>
        <p className="text-[13px] text-muted">Commencée à {started}</p>
      </div>
      <Link to={`/musculation/seances/${workout.id}/edition`} className={buttonClass('accent', 'sm')}>
        <Play className="size-3.5" aria-hidden />
        Reprendre
      </Link>
    </div>
  );
}
