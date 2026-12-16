import { CalendarDays, Clock, Dumbbell, Flame } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { DayStrip } from '../../components/calendar/DayStrip';
import { LiquidArt } from '../../components/visual/LiquidArt';
import { activitiesInRange, activityTotals, weekDays } from '../../domain/activities/summary';
import { useDayActivities } from '../../hooks/data/useDayActivities';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useFirstName } from '../../hooks/useFirstName';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { formatFullDate, formatLongDate, getGreeting, isSameDay, parseISODate, todayISO, toISODate } from '../../utils/date';
import { formatDuration } from '../../utils/format';
import { CardioDaySummary } from './components/CardioDaySummary';
import { DayNutritionCard } from './components/DayNutritionCard';
import { DayRecap } from './components/DayRecap';
import { ModuleCard } from './components/ModuleCard';
import { NutritionGauges } from './components/NutritionGauges';
import { WeekCard } from './components/WeekCard';
import { MobileDashboard, type DashboardViewProps } from './MobileDashboard';
import { useModulePreviews } from './useModulePreviews';

/** Home. Phones get their own composition; both read the same data. */
export function DashboardPage() {
  useDocumentTitle('Accueil');
  // Kept here: rotating the phone switches layout and must not lose the selected day
  const [selected, setSelected] = useState(todayISO);
  const isMobile = useIsMobile();
  return isMobile ? (
    <MobileDashboard selected={selected} onSelect={setSelected} />
  ) : (
    <DesktopDashboard selected={selected} onSelect={setSelected} />
  );
}

function DesktopDashboard({ selected: selectedISO, onSelect }: DashboardViewProps) {
  const now = new Date();
  const today = todayISO();
  const [firstName] = useFirstName();
  const selected = useMemo(() => parseISODate(selectedISO), [selectedISO]);

  const { byDate } = useDayActivities();
  const activeDays = useMemo(() => new Set(byDate.keys()), [byDate]);
  const all = useMemo(() => [...byDate.values()].flat(), [byDate]);
  const dayActivities = byDate.get(selectedISO) ?? [];
  const previews = useModulePreviews();
  const isToday = isSameDay(selected, now);

  const days = weekDays(parseISODate(today));
  const week = activityTotals(activitiesInRange(all, { from: days[0]!, to: days[6]! }));

  return (
    <>
      {/* Hero: date and welcome, lit by the liquid sculpture */}
      <section className="glass-hero relative mb-6 overflow-hidden rounded-[32px] px-8 py-9 lg:px-11 lg:py-11">
        <LiquidArt className="absolute -right-[18%] -top-[30%] h-[170%] w-[78%] opacity-95 [mask-image:linear-gradient(90deg,transparent,#000_35%)]" />
        <div className="relative max-w-xl">
          <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-accent">
            <CalendarDays className="size-4" aria-hidden />
            {formatLongDate(now)}
          </p>
          <h1 className="text-gradient mt-3 pb-1 text-[48px] font-semibold leading-[1.05] tracking-[-0.04em] lg:text-[56px]">
            {firstName ? `${getGreeting(now)}, ${firstName}` : getGreeting(now)}
          </h1>
          <p className="mt-3 text-[16px] text-muted">Voici un aperçu de vos activités sportives.</p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            <HeroStat icon={Dumbbell} value={String(week.count)} label={week.count > 1 ? 'séances cette semaine' : 'séance cette semaine'} />
            <HeroStat icon={Flame} value={String(week.activeDays)} label={week.activeDays > 1 ? 'jours actifs' : 'jour actif'} />
            <HeroStat icon={Clock} value={formatDuration(week.minutes)} label="d’activité" />
          </div>
        </div>
      </section>

      <DayStrip selected={selected} onSelect={(day) => onSelect(toISODate(day))} activeDays={activeDays} />

      <div className="mt-10 grid gap-x-6 gap-y-10 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Section
          id="recap-heading"
          title={isToday ? 'Aujourd’hui' : formatFullDate(selected)}
          aside={dayActivities.length > 0 ? `${dayActivities.length} activité${dayActivities.length > 1 ? 's' : ''}` : undefined}
        >
          <CardioDaySummary date={selectedISO} />
          <DayRecap activities={dayActivities} />
        </Section>

        <div className="flex flex-col gap-10">
          <Section id="nutrition-day-heading" title="Nutrition du jour">
            <DayNutritionCard date={selectedISO} ringSize={124} />
          </Section>
          <Section id="week-heading" title="Cette semaine">
            <WeekCard all={all} today={today} />
          </Section>
        </div>
      </div>

      <Section id="nutrition-heading" title="Objectifs nutritionnels" className="mt-10">
        <NutritionGauges date={selectedISO} />
      </Section>

      <Section
        id="modules-heading"
        title="Modules"
        className="mt-10"
        aside={previews.some((p) => p.isSample) ? 'Les cartes « Exemple » affichent des valeurs fictives' : undefined}
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {previews.map((preview) => (
            <ModuleCard key={preview.sectionId} preview={preview} />
          ))}
        </div>
      </Section>
    </>
  );
}

function HeroStat({ icon: Icon, value, label }: { icon: typeof Clock; value: string; label: string }) {
  return (
    <span className="glass-bar flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4">
      <span className="accent-fill flex size-8 items-center justify-center rounded-full">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="text-[17px] font-semibold tracking-[-0.02em] tabular-nums">{value}</span>
      <span className="text-[13px] text-muted">{label}</span>
    </span>
  );
}

function Section({
  id,
  title,
  aside,
  className,
  children,
}: {
  id: string;
  title: string;
  aside?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id={id} className="text-[20px] font-semibold tracking-[-0.025em]">
          {title}
        </h2>
        {aside && <p className="text-right text-[13px] text-subtle">{aside}</p>}
      </div>
      {children}
    </section>
  );
}
