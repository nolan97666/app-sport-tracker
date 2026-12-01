import { ChartColumn, History, LayoutGrid, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatedOutlet } from '../../components/AnimatedOutlet';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { buttonClass } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { useRegisterBack } from '../../navigation/pageChrome';
import { getNavItem } from '../../navigation/navItems';

const TABS: SubNavItem[] = [
  { to: '/boxe', label: 'Tableau de bord', shortLabel: 'Aperçu', icon: LayoutGrid, end: true },
  { to: '/boxe/historique', label: 'Historique', icon: History },
  { to: '/boxe/statistiques', label: 'Statistiques', icon: ChartColumn },
];

/** Shell of the Boxing module: header with the quick add action, secondary navigation. */
export function BoxingLayout() {
  const section = getNavItem('boxing');
  useRegisterBack('/activites');
  return (
    <>
      <PageHeader
        title={section.label}
        description={section.description}
        actions={
          <Link to="/boxe/nouvelle" className={buttonClass('accent')}>
            <Plus className="size-4" aria-hidden />
            <span className="max-md:hidden">Nouvelle séance</span>
            <span className="md:hidden">Séance</span>
          </Link>
        }
      />
      <SubNav items={TABS} label="Navigation Boxe" />
      <AnimatedOutlet />
    </>
  );
}
