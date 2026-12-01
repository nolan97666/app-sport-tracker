import { CalendarDays, ChartColumn, LayoutGrid, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatedOutlet } from '../../components/AnimatedOutlet';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { buttonClass } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { useRegisterBack } from '../../navigation/pageChrome';
import { getNavItem } from '../../navigation/navItems';

const TABS: SubNavItem[] = [
  { to: '/cardio', label: 'Vue d’ensemble', shortLabel: 'Aperçu', icon: LayoutGrid, end: true },
  { to: '/cardio/enregistrer', label: 'Enregistrer', icon: Plus, desktopOnly: true },
  { to: '/cardio/historique', label: 'Historique', icon: CalendarDays },
  { to: '/cardio/statistiques', label: 'Statistiques', icon: ChartColumn },
];

/** Shell of the Cardio module: header with the main action, secondary navigation. */
export function CardioLayout() {
  const section = getNavItem('cardio');
  // On phones, recording is a full screen of its own
  const focused = useLocation().pathname === '/cardio/enregistrer';
  useRegisterBack(focused ? '/cardio' : '/activites');
  return (
    <>
      <div className={focused ? 'max-md:hidden' : undefined}>
      <PageHeader
        title={section.label}
        description={section.description}
        actions={
          <Link to="/cardio/enregistrer" className={buttonClass('accent')}>
            <Plus className="size-4" aria-hidden />
            Enregistrer<span className="max-md:hidden"> une activité</span>
          </Link>
        }
      />
      <SubNav items={TABS} label="Navigation Cardio" />
      </div>
      <AnimatedOutlet />
    </>
  );
}
