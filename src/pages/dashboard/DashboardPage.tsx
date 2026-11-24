import { FlaskConical } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { PageHeader } from '../../components/ui/PageHeader';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatLongDate, getGreeting } from '../../utils/date';
import { ModuleCard } from './components/ModuleCard';
import { SAMPLE_MODULE_PREVIEWS } from './sampleData';

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const now = new Date();

  return (
    <>
      <PageHeader
        eyebrow={formatLongDate(now)}
        title={getGreeting(now)}
        description="Voici un aperçu de vos activités sportives."
        actions={
          <Badge tone="accent">
            <FlaskConical className="size-3" aria-hidden />
            Données d'exemple
          </Badge>
        }
      />

      <section aria-labelledby="modules-heading">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="modules-heading" className="text-[17px] font-semibold tracking-[-0.015em]">
            Modules
          </h2>
          <p className="text-[13px] text-subtle">Valeurs fictives, à titre d'illustration</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SAMPLE_MODULE_PREVIEWS.map((preview, index) => (
            <ModuleCard
              key={preview.sectionId}
              preview={preview}
              className={index === 0 ? 'sm:col-span-2' : undefined}
            />
          ))}
        </div>
      </section>
    </>
  );
}
