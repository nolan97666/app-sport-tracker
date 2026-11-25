import { ChartLine, History, Ruler } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { SubNav, type SubNavItem } from '../../components/SubNav';
import { PageHeader } from '../../components/ui/PageHeader';
import { getNavItem } from '../../navigation/navItems';

const TABS: SubNavItem[] = [
  { to: '/progression', label: 'Mesures', icon: Ruler, end: true },
  { to: '/progression/historique', label: 'Historique', icon: History },
  { to: '/progression/graphiques', label: 'Graphiques', icon: ChartLine },
];

export function ProgressLayout() {
  const section = getNavItem('progress');
  return (
    <>
      <PageHeader title={section.label} description={section.description} />
      <SubNav items={TABS} label="Navigation Progression" />
      <Outlet />
    </>
  );
}
