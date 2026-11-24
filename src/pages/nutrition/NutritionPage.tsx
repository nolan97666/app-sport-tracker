import { ModulePlaceholder } from '../../components/ModulePlaceholder';
import { getNavItem } from '../../navigation/navItems';

export function NutritionPage() {
  return <ModulePlaceholder section={getNavItem('nutrition')} />;
}
