import { ChartColumn, History, LayoutGrid, Plus } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { buttonClass } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { getNavItem } from '../../navigation/navItems';

const TABS: SubNavItem[] = [
  { to: '/boxe', label: 'Tableau de bord', icon: LayoutGrid, end: true },
  { to: '/boxe/historique', label: 'Historique', icon: History },
  { to: '/boxe/statistiques', label: 'Statistiques', icon: ChartColumn },
];

/** Shell of the Boxing module: header with the quick add action, secondary navigation. */
export function BoxingLayout() {
  const section = getNavItem('boxing');
  return (
    <>
      <PageHeader
        title={section.label}
        description={section.description}
        actions={
          <Link to="/boxe/nouvelle" className={buttonClass('accent')}>
            <Plus className="size-4" aria-hidden />
            Nouvelle séance
          </Link>
        }
      />
      <SubNav items={TABS} label="Navigation Boxe" />
      <Outlet />
    </>
  );
}
