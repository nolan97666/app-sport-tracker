import { ChevronRight, CircleUserRound, Play } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ActivityList } from '../../components/activities/ActivityList';
import { WeekStrip } from '../../components/calendar/WeekStrip';
import { PageHeader } from '../../components/ui/PageHeader';
import { LiquidArt } from '../../components/visual/LiquidArt';
import { useDayActivities } from '../../hooks/data/useDayActivities';
import { useInProgressWorkout } from '../../hooks/data/useStrengthData';
import { useFirstName } from '../../hooks/useFirstName';
import { getNavItem } from '../../navigation/navItems';
import { formatLongDate, getGreeting, parseISODate, todayISO } from '../../utils/date';
import { DayNutritionCard } from './components/DayNutritionCard';
import { WeekCard } from './components/WeekCard';
import { useModulePreviews } from './useModulePreviews';

export interface DashboardViewProps {
  /** Selected ISO day. */
  selected: string;
  onSelect: (iso: string) => void;
}

/** Phone home: what matters today first, then the week, then everything else. */
export function MobileDashboard({ selected, onSelect }: DashboardViewProps) {
  const now = new Date();
  const today = todayISO();
  const [firstName] = useFirstName();
  const workout = useInProgressWorkout();
  const { byDate } = useDayActivities();
  const previews = useModulePreviews();

  const activeDays = useMemo(() => new Set(byDate.keys()), [byDate]);
  const all = useMemo(() => [...byDate.values()].flat().sort((a, b) => b.date.localeCompare(a.date)), [byDate]);
  const dayActivities = byDate.get(selected) ?? [];
  const recent = all.filter((a) => a.date !== selected && a.date <= today).slice(0, 3);

  return (
    <div className="relative flex flex-col gap-7">
      {/* Liquid light behind the greeting, dissolving into the page */}
      <LiquidArt className="absolute -right-[45%] -top-24 h-80 w-[150%] opacity-75 [mask-image:linear-gradient(180deg,#000_35%,transparent_95%)]" />

      <div className="relative flex flex-col gap-4">
        <PageHeader
          eyebrow={formatLongDate(now)}
          title={firstName ? `${getGreeting(now)}, ${firstName}` : getGreeting(now)}
          glow
          actions={
            <Link to="/profil" aria-label="Profil" className="glass-bar flex size-11 items-center justify-center rounded-full">
              <CircleUserRound className="size-6 text-fg" strokeWidth={1.5} aria-hidden />
            </Link>
          }
        />
        {workout && (
          <Link
            to={`/musculation/seances/${workout.id}/edition`}
            className="glass-hero flex min-h-14 items-center gap-3 rounded-card px-4 py-2"
          >
            <span className="accent-fill flex size-9 shrink-0 items-center justify-center rounded-full">
              <Play className="size-4 fill-current" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 truncate text-[16px] font-medium">Reprendre · {workout.name}</span>
            <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
          </Link>
        )}
        <div className="glass rounded-card px-4">
          <WeekStrip selected={selected} onSelect={onSelect} activeDays={activeDays} />
        </div>
        <DayNutritionCard date={selected} />
      </div>

      <Section title={selected === today ? 'Aujourd’hui' : formatLongDate(parseISODate(selected))} to="/activites" linkLabel="Calendrier">
        {dayActivities.length > 0 ? (
          <ActivityList activities={dayActivities} />
        ) : (
          <p className="glass-subtle rounded-card px-4 py-4 text-[15px] text-subtle">Aucune activité enregistrée.</p>
        )}
      </Section>

      <Section title="Cette semaine" to="/activites?vue=stats" linkLabel="Statistiques">
        <WeekCard all={all} today={today} />
      </Section>

      <Section title="Modules">
        <div className="grid grid-cols-2 gap-2.5">
          {previews.map((preview) => {
            const { label, path, icon: Icon } = getNavItem(preview.sectionId);
            return (
              <Link key={preview.sectionId} to={path} className="glass flex min-w-0 flex-col gap-3 rounded-card p-3.5 active:scale-[0.98]">
                <span className="flex items-center gap-2.5 text-[14px] font-medium text-muted">
                  <span className="tile flex size-8 shrink-0 items-center justify-center rounded-[10px]">
                    <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="truncate">{label}</span>
                </span>
                <span className="truncate text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                  {preview.value} <span className="text-[13px] font-medium tracking-normal text-subtle">{preview.unit}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </Section>

      {recent.length > 0 && (
        <Section title="Activités récentes">
          <ActivityList activities={recent} showDate />
        </Section>
      )}
    </div>
  );
}

function Section({ title, to, linkLabel, children }: { title: string; to?: string; linkLabel?: string; children: ReactNode }) {
  return (
    <section className="relative">
      <div className="mb-1.5 flex min-h-11 items-center justify-between gap-3 px-1">
        <h2 className="truncate text-[21px] font-semibold tracking-[-0.025em]">{title}</h2>
        {to && (
          <Link to={to} className="-mr-1 flex min-h-11 shrink-0 items-center gap-0.5 pl-3 text-[15px] text-accent">
            {linkLabel}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
