import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  addDays,
  addMonths,
  formatMonthYear,
  formatWeekdayShort,
  getMonthDays,
  isSameDay,
  toISODate,
} from '../../utils/date';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';

interface DayStripProps {
  selected: Date;
  onSelect: (date: Date) => void;
  /** ISO days with at least one activity (highlighted in green). */
  activeDays: ReadonlySet<string>;
  /** Screen-reader text for highlighted days. */
  activeLabel?: string;
}

/** Horizontal calendar of the selected month's days. */
export function DayStrip({ selected, onSelect, activeDays, activeLabel = 'activité enregistrée' }: DayStripProps) {
  const today = new Date();
  const days = getMonthDays(selected);
  const selectedRef = useRef<HTMLButtonElement>(null);
  const isToday = isSameDay(selected, today);

  // Keep the selected day visible (moves the rail only, never the page)
  useEffect(() => {
    const day = selectedRef.current;
    const rail = day?.parentElement;
    if (!day || !rail) return;
    rail.scrollTo({ left: day.offsetLeft - rail.offsetLeft - (rail.clientWidth - day.offsetWidth) / 2, behavior: 'smooth' });
  }, [selected]);

  return (
    <section aria-label="Calendrier" className="glass rounded-card p-3 sm:p-5">
      <div className="mb-2 flex items-center justify-between gap-1 sm:mb-4 sm:gap-3">
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" onClick={() => onSelect(addMonths(selected, -1))} aria-label="Mois précédent">
            <ChevronLeft className="size-4" />
          </Button>
          <h2 className="text-center text-[16px] font-semibold tracking-[-0.015em] sm:min-w-36">
            {formatMonthYear(selected)}
          </h2>
          <Button size="icon" variant="ghost" onClick={() => onSelect(addMonths(selected, 1))} aria-label="Mois suivant">
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => onSelect(today)} disabled={isToday}>
            Aujourd’hui
          </Button>
          {/* Day arrows: on phones the strip is swiped instead */}
          <div className="hidden items-center gap-1 sm:flex">
          <Button size="icon" variant="ghost" onClick={() => onSelect(addDays(selected, -1))} aria-label="Jour précédent">
            <ChevronLeft className="size-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => onSelect(addDays(selected, 1))} aria-label="Jour suivant">
            <ChevronRight className="size-4" />
          </Button>
          </div>
        </div>
      </div>

      <div className="rail -mx-3 gap-1.5 px-3 pb-1 sm:-mx-1 sm:px-1">
        {days.map((day) => {
          const iso = toISODate(day);
          const isSelected = isSameDay(day, selected);
          const hasActivity = activeDays.has(iso);
          const isCurrent = isSameDay(day, today);
          return (
            <button
              key={iso}
              ref={isSelected ? selectedRef : undefined}
              type="button"
              onClick={() => onSelect(day)}
              aria-pressed={isSelected}
              aria-label={`${day.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}${hasActivity ? `, ${activeLabel}` : ''}`}
              className={cn(
                'flex w-12 shrink-0 snap-center flex-col items-center gap-1 rounded-2xl py-2.5 transition-colors duration-200 ease-apple',
                isSelected
                  ? 'accent-fill'
                  : hasActivity
                    ? 'bg-accent-soft text-fg hover:bg-accent/20'
                    : 'text-muted hover:bg-white/[0.05]',
              )}
            >
              <span className={cn('text-[11px] font-medium', isSelected ? 'text-on-accent/75' : 'text-subtle')}>
                {formatWeekdayShort(day).replace('.', '')}
              </span>
              <span className={cn('text-[17px] font-semibold tabular-nums', !isSelected && isCurrent && 'text-accent')}>
                {day.getDate()}
              </span>
              <span
                className={cn(
                  'size-1.5 rounded-full',
                  hasActivity ? (isSelected ? 'bg-on-accent' : 'bg-accent shadow-[0_0_6px_var(--color-accent)]') : 'bg-transparent',
                )}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
