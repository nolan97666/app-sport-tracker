import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { NavItem } from '../types/navigation';
import { Badge } from './ui/Badge';
import { EmptyState } from './ui/EmptyState';
import { PageHeader } from './ui/PageHeader';

interface ModulePlaceholderProps {
  section: NavItem;
}

/** Shared skeleton for modules that are not built yet. */
export function ModulePlaceholder({ section }: ModulePlaceholderProps) {
  useDocumentTitle(section.label);

  return (
    <>
      <PageHeader
        title={section.label}
        description={section.description}
        actions={<Badge>En préparation</Badge>}
      />
      <EmptyState
        icon={section.icon}
        title="Bientôt disponible"
        description={`Le module ${section.label} sera construit dans une prochaine étape. Cet espace accueillera son contenu.`}
      />
    </>
  );
}
