import { ModulePlaceholder } from '../../components/ModulePlaceholder';
import { getNavItem } from '../../navigation/navItems';

export function ProgressPage() {
  return <ModulePlaceholder section={getNavItem('progress')} />;
}
