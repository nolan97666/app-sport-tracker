import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MonthCalendar } from '../../../components/calendar/MonthCalendar';
import { buttonClass } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { summarizeWorkout } from '../../../domain/strength/stats';
import { useCompletedWorkouts, useExerciseCatalog } from '../../../hooks/data/useStrengthData';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { formatFullDate, parseISODate, startOfMonth, todayISO } from '../../../utils/date';
import { formatCompact, formatDuration, pluralize } from '../../../utils/format';
import { WorkoutExercisesView } from '../components/WorkoutExercisesView';

export function StrengthCalendarPage() {
  useDocumentTitle('Calendrier musculation');
  const workouts = useCompletedWorkouts();
  const { getExercise } = useExerciseCatalog();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<string>(todayISO());

  const activeDays = useMemo(() => new Set((workouts ?? []).map((w) => w.date)), [workouts]);
  const dayWorkouts = useMemo(() => (workouts ?? []).filter((w) => w.date === selected).reverse(), [workouts, selected]);

  const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
  const monthCount = (workouts ?? []).filter((w) => w.date.startsWith(monthKey)).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start">
      <Card className="lg:sticky lg:top-8">
        <MonthCalendar
          month={month}
          onMonthChange={setMonth}
          selected={selected}
          onSelect={(iso) => {
            setSelected(iso);
            const d = parseISODate(iso);
            if (d.getMonth() !== month.getMonth()) setMonth(startOfMonth(d));
          }}
          activeDays={activeDays}
        />
        <p className="mt-4 flex items-center gap-2 border-t border-hairline pt-4 text-[13px] text-muted">
          <span className="size-2 rounded-full bg-accent" aria-hidden />
          {pluralize(monthCount, 'séance')} ce mois-ci
        </p>
      </Card>

      <section aria-live="polite">
        <h2 className="mb-4 text-[20px] font-semibold tracking-[-0.02em]">{formatFullDate(parseISODate(selected))}</h2>

        {dayWorkouts.length === 0 ? (
          <Card className="flex flex-col items-center py-12 text-center">
            <CalendarDays className="size-6 text-subtle" aria-hidden />
            <p className="mt-3 text-[15px] font-medium">Aucune séance ce jour-là</p>
            <p className="mt-1 text-[13px] text-subtle">Les jours en vert sont ceux où une séance a été enregistrée.</p>
          </Card>
        ) : (
          <div className="flex flex-col gap-6">
            {dayWorkouts.map((workout) => {
              const summary = summarizeWorkout(workout);
              return (
                <article key={workout.id}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-[17px] font-semibold">{workout.name}</h3>
                      <p className="text-[13px] text-subtle">
                        {[
                          workout.durationMinutes ? formatDuration(workout.durationMinutes) : null,
                          pluralize(summary.sets, 'série'),
                          summary.volume ? `${formatCompact(summary.volume)} kg` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <Link to={`/musculation/seances/${workout.id}`} className={buttonClass('secondary', 'sm')}>
                      Ouvrir
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </Link>
                  </div>
                  <WorkoutExercisesView workout={workout} getExercise={getExercise} />
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
