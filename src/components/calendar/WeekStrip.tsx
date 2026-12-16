import { ChevronLeft, ChevronRight } from 'lucide-react';
import { weekDays } from '../../domain/activities/summary';
import { cn } from '../../utils/cn';
import { addDays, parseISODate, todayISO, toISODate, WEEKDAY_INITIALS } from '../../utils/date';

interface WeekStripProps {
  /** Selected ISO day: its week is displayed. */
  selected: string;
  onSelect: (iso: string) => void;
  activeDays: ReadonlySet<string>;
}

/** One week at a glance, seven finger-sized days. */
export function WeekStrip({ selected, onSelect, activeDays }: WeekStripProps) {
  const today = todayISO();
  const shift = (days: number) => onSelect(toISODate(addDays(parseISODate(selected), days)));

  return (
    <section aria-label="Semaine" className="flex items-center">
      <button type="button" onClick={() => shift(-7)} aria-label="Semaine précédente" className="-ml-3 flex h-16 w-11 shrink-0 items-center justify-center text-subtle">
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      <div className="grid flex-1 grid-cols-7">
        {weekDays(parseISODate(selected)).map((iso, index) => {
          const day = parseISODate(iso);
          const isSelected = iso === selected;
          const active = activeDays.has(iso);
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelect(iso)}
              aria-pressed={isSelected}
              aria-label={`${day.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}${active ? ', activité enregistrée' : ''}`}
              className="flex h-16 min-w-0 flex-col items-center justify-center gap-1"
            >
              <span className="text-[11px] font-medium text-subtle">{WEEKDAY_INITIALS[index]}</span>
              <span
                className={cn(
                  'flex size-9 items-center justify-center rounded-full text-[16px] font-semibold tabular-nums transition-colors duration-200',
                  isSelected ? 'accent-fill' : active ? 'bg-accent-soft text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-accent)_25%,transparent)]' : iso === today ? 'text-accent' : 'text-fg',
                  !isSelected && iso === today && 'ring-1 ring-inset ring-white/25',
                )}
              >
                {day.getDate()}
              </span>
            </button>
          );
        })}
      </div>
      <button type="button" onClick={() => shift(7)} aria-label="Semaine suivante" className="-mr-3 flex h-16 w-11 shrink-0 items-center justify-center text-subtle">
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </section>
  );
}
