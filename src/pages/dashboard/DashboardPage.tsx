import { useMemo, useState } from 'react';
import { DayStrip } from '../../components/calendar/DayStrip';
import { PageHeader } from '../../components/ui/PageHeader';
import { useDayActivities } from '../../hooks/data/useDayActivities';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatFullDate, formatLongDate, getGreeting, isSameDay, toISODate } from '../../utils/date';
import { CardioDaySummary } from './components/CardioDaySummary';
import { DayRecap } from './components/DayRecap';
import { ModuleCard } from './components/ModuleCard';
import { NutritionGauges } from './components/NutritionGauges';
import { useModulePreviews } from './useModulePreviews';

export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const now = new Date();
  const [selected, setSelected] = useState(now);
  const selectedISO = toISODate(selected);

  const { byDate } = useDayActivities();
  const activeDays = useMemo(() => new Set(byDate.keys()), [byDate]);
  const dayActivities = byDate.get(selectedISO) ?? [];
  const previews = useModulePreviews();
  const isToday = isSameDay(selected, now);

  return (
    <>
      <PageHeader eyebrow={formatLongDate(now)} title={getGreeting(now)} description="Voici un aperçu de vos activités sportives." />

      <DayStrip selected={selected} onSelect={setSelected} activeDays={activeDays} />

      <section aria-labelledby="recap-heading" className="mt-8">
        <h2 id="recap-heading" className="mb-4 text-[17px] font-semibold tracking-[-0.015em]">
          {isToday ? 'Aujourd’hui' : formatFullDate(selected)}
          {dayActivities.length > 0 && (
            <span className="ml-2 text-[14px] font-normal text-subtle">
              {dayActivities.length} activité{dayActivities.length > 1 ? 's' : ''}
            </span>
          )}
        </h2>
        <CardioDaySummary date={selectedISO} />
        <DayRecap activities={dayActivities} />
      </section>

      <section aria-labelledby="nutrition-heading" className="mt-10">
        <h2 id="nutrition-heading" className="mb-4 text-[17px] font-semibold tracking-[-0.015em]">
          Nutrition
        </h2>
        <NutritionGauges date={selectedISO} />
      </section>

      <section aria-labelledby="modules-heading" className="mt-10">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="modules-heading" className="text-[17px] font-semibold tracking-[-0.015em]">
            Modules
          </h2>
          {previews.some((p) => p.isSample) && (
            <p className="text-right text-[12px] text-subtle">Les cartes « Exemple » affichent des valeurs fictives</p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {previews.map((preview) => (
            <ModuleCard key={preview.sectionId} preview={preview} />
          ))}
        </div>
      </section>
    </>
  );
}
