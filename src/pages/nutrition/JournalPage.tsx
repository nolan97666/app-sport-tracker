import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DayStrip } from '../../components/calendar/DayStrip';
import { BurnedCaloriesDialog } from '../../components/nutrition/BurnedCaloriesDialog';
import { CalorieSummaryCard } from '../../components/nutrition/CalorieSummaryCard';
import { EntryEditDialog } from '../../components/nutrition/EntryEditDialog';
import { MealCard } from '../../components/nutrition/MealCard';
import { UndoToast } from '../../components/nutrition/UndoToast';
import { MEAL_SHARES, MEALS } from '../../data/meals';
import { useLoggedNutritionDates, useNutritionDay } from '../../hooks/data/useNutritionData';
import { deleteFoodEntry, restoreFoodEntry } from '../../services/nutritionService';
import type { MealType, NutritionEntry } from '../../types/nutrition';
import { addDays, formatFullDate, isSameDay, parseISODate, toISODate } from '../../utils/date';
import { useNutritionContext } from './NutritionLayout';

function dayTitle(day: Date): string {
  const today = new Date();
  if (isSameDay(day, today)) return 'Aujourd’hui';
  if (isSameDay(day, addDays(today, -1))) return 'Hier';
  if (isSameDay(day, addDays(today, 1))) return 'Demain';
  return day.toLocaleDateString('fr-FR', { weekday: 'long' }).replace(/^./, (c) => c.toUpperCase());
}

/** Main page of the module: day picker, calorie summary, meals. */
export function JournalPage() {
  const { date, setDate } = useNutritionContext();
  const [, setParams] = useSearchParams();
  const navigate = useNavigate();
  const selected = parseISODate(date);

  const select = (day: Date) => {
    setDate(toISODate(day));
    // Keep the URL shareable (Dashboard links to /nutrition?date=…)
    setParams(isSameDay(day, new Date()) ? {} : { date: toISODate(day) }, { replace: true });
  };

  const day = useNutritionDay(date);
  const loggedDates = useLoggedNutritionDates();
  const [expanded, setExpanded] = useState<ReadonlySet<MealType>>(new Set());
  const [editing, setEditing] = useState<NutritionEntry | null>(null);
  const [burnedOpen, setBurnedOpen] = useState(false);
  const [deleted, setDeleted] = useState<NutritionEntry | null>(null);
  const dismissToast = useCallback(() => setDeleted(null), []);

  const entries = useMemo(() => day?.entries ?? [], [day]);

  const toggle = (meal: MealType) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(meal)) next.add(meal);
      return next;
    });

  const remove = async (entry: NutritionEntry) => {
    await deleteFoodEntry(entry.id);
    setDeleted(entry);
  };

  return (
    <>
      <div className="mb-4 hidden items-baseline justify-between gap-3 md:flex">
        <div>
          <h2 className="text-[24px] font-semibold tracking-[-0.02em]">{dayTitle(selected)}</h2>
          <p className="text-[14px] text-muted">{formatFullDate(selected)}</p>
        </div>
      </div>

      <DayStrip selected={selected} onSelect={select} activeDays={loggedDates ?? new Set()} activeLabel="repas enregistrés" />

      {day && (
        <div className="mt-4 flex flex-col gap-5 md:mt-6 md:gap-6">
          <section aria-label={`Bilan du ${formatFullDate(selected)}`}>
            <CalorieSummaryCard summary={day.summary} onEditBurned={() => setBurnedOpen(true)} />
          </section>

          <section aria-labelledby="meals-heading">
            <h2 id="meals-heading" className="mb-3 text-[17px] font-semibold tracking-[-0.015em]">
              Repas de la journée
            </h2>
            <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
              {MEALS.map((meal) => (
                <MealCard
                  key={meal.id}
                  meal={meal.id}
                  entries={entries.filter((e) => e.meal === meal.id)}
                  calorieGoal={day.goals ? Math.round(day.goals.calories * MEAL_SHARES[meal.id]) : null}
                  expanded={expanded.has(meal.id)}
                  onToggle={() => toggle(meal.id)}
                  onAdd={() => navigate(`/nutrition/ajouter?meal=${meal.id}`)}
                  onEdit={setEditing}
                  onDelete={(entry) => void remove(entry)}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      <EntryEditDialog entry={editing} onClose={() => setEditing(null)} />
      <BurnedCaloriesDialog open={burnedOpen} onClose={() => setBurnedOpen(false)} date={date} />
      <UndoToast
        message={deleted ? `${deleted.label} supprimé` : null}
        onDismiss={dismissToast}
        onUndo={
          deleted
            ? () => {
                void restoreFoodEntry(deleted);
                setDeleted(null);
              }
            : undefined
        }
      />
    </>
  );
}
