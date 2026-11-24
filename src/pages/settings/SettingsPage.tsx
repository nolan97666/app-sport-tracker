import { ModulePlaceholder } from '../../components/ModulePlaceholder';
import { getNavItem } from '../../navigation/navItems';

export function SettingsPage() {
  return <ModulePlaceholder section={getNavItem('settings')} />;
}
