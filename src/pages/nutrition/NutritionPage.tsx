import { Target } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DayStrip } from '../../components/calendar/DayStrip';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { MEALS, mealForTime } from '../../data/meals';
import { sumTotals } from '../../domain/nutrition';
import { useLoggedNutritionDates, useNutritionDay } from '../../hooks/data/useNutritionData';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { getNavItem } from '../../navigation/navItems';
import type { MealType, NutritionEntry } from '../../types/nutrition';
import { formatFullDate, isSameDay, parseISODate, todayISO, toISODate } from '../../utils/date';
import { CalorieSummary } from './components/CalorieSummary';
import { FoodEntryDialog } from './components/FoodEntryDialog';
import { GoalsDialog } from './components/GoalsDialog';
import { MealSection } from './components/MealSection';

type Editing = { meal: MealType; entry?: NutritionEntry } | null;

/** Food journal of a day, in the spirit of Yazio. */
export function NutritionPage() {
  const section = getNavItem('nutrition');
  useDocumentTitle(section.label);

  // Selected day lives in the URL (?date=YYYY-MM-DD) so other pages can link to it
  const [params, setParams] = useSearchParams();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') ?? '') ? params.get('date')! : todayISO();
  const selected = parseISODate(date);
  const select = (day: Date) =>
    setParams(isSameDay(day, new Date()) ? {} : { date: toISODate(day) }, { replace: true });

  const day = useNutritionDay(date);
  const loggedDates = useLoggedNutritionDates();
  const [editing, setEditing] = useState<Editing>(null);
  const [goalsOpen, setGoalsOpen] = useState(false);

  const entries = useMemo(() => day?.entries ?? [], [day]);
  const totals = useMemo(() => sumTotals(entries), [entries]);

  return (
    <>
      <PageHeader
        title={section.label}
        description={section.description}
        actions={
          <Button onClick={() => setGoalsOpen(true)}>
            <Target className="size-4" aria-hidden />
            Objectifs
          </Button>
        }
      />

      <DayStrip selected={selected} onSelect={select} activeDays={loggedDates ?? new Set()} activeLabel="repas enregistrés" />

      {day && (
        <div className="mt-6 flex flex-col gap-6">
          <section aria-label={`Bilan du ${formatFullDate(selected)}`}>
            <CalorieSummary totals={totals} goals={day.goals} onEditGoals={() => setGoalsOpen(true)} />
          </section>

          <section aria-labelledby="meals-heading">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 id="meals-heading" className="text-[17px] font-semibold tracking-[-0.015em]">
                Repas
              </h2>
              <Button size="sm" variant="ghost" onClick={() => setEditing({ meal: mealForTime() })}>
                Ajout rapide
              </Button>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
              {MEALS.map((meal) => (
                <MealSection
                  key={meal.id}
                  meal={meal.id}
                  entries={entries.filter((e) => e.meal === meal.id)}
                  onAdd={() => setEditing({ meal: meal.id })}
                  onEdit={(entry) => setEditing({ meal: entry.meal, entry })}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      <FoodEntryDialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        date={date}
        meal={editing?.meal ?? 'breakfast'}
        entry={editing?.entry}
      />
      <GoalsDialog open={goalsOpen} onClose={() => setGoalsOpen(false)} goals={day?.goals ?? null} />
    </>
  );
}
