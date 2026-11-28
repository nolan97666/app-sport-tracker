import { CalendarDays, ChartColumn, LayoutGrid, Plus } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { buttonClass } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { getNavItem } from '../../navigation/navItems';

const TABS: SubNavItem[] = [
  { to: '/cardio', label: 'Vue d’ensemble', icon: LayoutGrid, end: true },
  { to: '/cardio/enregistrer', label: 'Enregistrer', icon: Plus },
  { to: '/cardio/historique', label: 'Historique', icon: CalendarDays },
  { to: '/cardio/statistiques', label: 'Statistiques', icon: ChartColumn },
];

/** Shell of the Cardio module: header with the main action, secondary navigation. */
export function CardioLayout() {
  const section = getNavItem('cardio');
  return (
    <>
      <PageHeader
        title={section.label}
        description={section.description}
        actions={
          <Link to="/cardio/enregistrer" className={buttonClass('accent')}>
            <Plus className="size-4" aria-hidden />
            Enregistrer une activité
          </Link>
        }
      />
      <SubNav items={TABS} label="Navigation Cardio" />
      <Outlet />
    </>
  );
}
