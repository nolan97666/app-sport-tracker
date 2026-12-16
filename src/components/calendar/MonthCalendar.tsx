import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  addMonths,
  formatMonthYear,
  getMonthDays,
  isSameDay,
  startOfMonth,
  toISODate,
  WEEKDAY_INITIALS,
  weekdayIndex,
} from '../../utils/date';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';

interface MonthCalendarProps {
  month: Date;
  onMonthChange: (month: Date) => void;
  selected: string | null;
  onSelect: (isoDate: string) => void;
  /** ISO days highlighted in green. */
  activeDays: ReadonlySet<string>;
}

/** Full month grid, Monday first. */
export function MonthCalendar({ month, onMonthChange, selected, onSelect, activeDays }: MonthCalendarProps) {
  const days = getMonthDays(month);
  const leading = weekdayIndex(startOfMonth(month));
  const today = new Date();

  return (
    <div>
      <div className="mb-1 flex items-center justify-between sm:mb-4">
        <h2 className="text-[17px] font-semibold tracking-[-0.015em]">{formatMonthYear(month)}</h2>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => onMonthChange(startOfMonth(today))}>
            Ce mois
          </Button>
          <Button size="icon" variant="ghost" onClick={() => onMonthChange(addMonths(month, -1))} aria-label="Mois précédent">
            <ChevronLeft className="size-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => onMonthChange(addMonths(month, 1))} aria-label="Mois suivant">
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="-mx-1 grid grid-cols-7 gap-1 sm:mx-0 sm:gap-1.5">
        {WEEKDAY_INITIALS.map((initial, index) => (
          <div key={index} className="pb-2 text-center text-[11px] font-medium text-subtle">
            {initial}
          </div>
        ))}
        {Array.from({ length: leading }, (_, i) => (
          <div key={`blank-${i}`} aria-hidden />
        ))}
        {days.map((day) => {
          const iso = toISODate(day);
          const active = activeDays.has(iso);
          const isSelected = iso === selected;
          const isCurrent = isSameDay(day, today);
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelect(iso)}
              aria-pressed={isSelected}
              aria-label={`${day.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}${active ? ', séance enregistrée' : ''}`}
              className={cn(
                'flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl text-[17px] font-medium tabular-nums transition-colors duration-200 ease-apple sm:rounded-2xl sm:text-[15px]',
                isSelected
                  ? 'accent-fill'
                  : active
                    ? 'bg-accent-soft text-fg hover:bg-accent/20'
                    : 'text-muted hover:bg-white/[0.05]',
                !isSelected && isCurrent && 'ring-1 ring-inset ring-white/25',
              )}
            >
              {day.getDate()}
              <span
                className={cn('size-1 rounded-full', active ? (isSelected ? 'bg-on-accent' : 'bg-accent shadow-[0_0_6px_var(--color-accent)]') : 'bg-transparent')}
                aria-hidden
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
