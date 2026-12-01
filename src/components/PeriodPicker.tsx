import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { DateRange } from '../domain/strength/stats';
import {
  addDays,
  addMonths,
  endOfMonth,
  formatMonthYear,
  formatShortDate,
  parseISODate,
  startOfMonth,
  startOfWeek,
  toISODate,
} from '../utils/date';
import { Button } from './ui/Button';
import { TextInput } from './ui/Field';
import { SegmentedControl } from './ui/SegmentedControl';

export type PeriodMode = 'week' | 'month' | 'year' | 'custom';

export interface PeriodState {
  mode: PeriodMode;
  /** Any day inside the week / month shown. */
  anchor: string;
  custom: DateRange;
}

export function initialPeriod(mode: PeriodMode = 'month'): PeriodState {
  const today = new Date();
  return {
    mode,
    anchor: toISODate(today),
    custom: { from: toISODate(addDays(today, -29)), to: toISODate(today) },
  };
}

/** Resolves the picker state into a date range and a readable label. */
export function resolvePeriod(state: PeriodState): { range: DateRange; label: string; comparisonLabel: string } {
  const anchor = parseISODate(state.anchor);
  if (state.mode === 'week') {
    const start = startOfWeek(anchor);
    const end = addDays(start, 6);
    return {
      range: { from: toISODate(start), to: toISODate(end) },
      label: `Semaine du ${formatShortDate(start)} au ${formatShortDate(end)}`,
      comparisonLabel: 'vs semaine précédente',
    };
  }
  if (state.mode === 'year') {
    const year = anchor.getFullYear();
    return {
      range: { from: `${year}-01-01`, to: `${year}-12-31` },
      label: String(year),
      comparisonLabel: 'vs année précédente',
    };
  }
  if (state.mode === 'month') {
    return {
      range: { from: toISODate(startOfMonth(anchor)), to: toISODate(endOfMonth(anchor)) },
      label: formatMonthYear(anchor),
      comparisonLabel: 'vs mois précédent',
    };
  }
  const { from, to } = state.custom.from <= state.custom.to ? state.custom : { from: state.custom.to, to: state.custom.from };
  return {
    range: { from, to },
    label: `Du ${formatShortDate(parseISODate(from))} au ${formatShortDate(parseISODate(to))}`,
    comparisonLabel: 'vs période précédente',
  };
}

const MODE_LABELS: Record<PeriodMode, string> = {
  week: 'Semaine',
  month: 'Mois',
  year: 'Année',
  custom: 'Personnalisée',
};

const DEFAULT_MODES: readonly PeriodMode[] = ['week', 'month', 'custom'];

interface PeriodPickerProps {
  value: PeriodState;
  onChange: (value: PeriodState) => void;
  /** Modes offered (default: week, month, custom). */
  modes?: readonly PeriodMode[];
}

/** Week / month / year navigation or custom date range. */
export function PeriodPicker({ value, onChange, modes = DEFAULT_MODES }: PeriodPickerProps) {
  const { label } = resolvePeriod(value);
  const options = modes.map((m) => ({ value: m, label: MODE_LABELS[m] }));

  const shift = (direction: -1 | 1) => {
    const anchor = parseISODate(value.anchor);
    const next =
      value.mode === 'week' ? addDays(anchor, 7 * direction) : addMonths(anchor, value.mode === 'year' ? 12 * direction : direction);
    onChange({ ...value, anchor: toISODate(next) });
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <SegmentedControl label="Période" options={options} value={value.mode} onChange={(mode) => onChange({ ...value, mode })} />

      {value.mode === 'custom' ? (
        <div className="flex items-center gap-2">
          <TextInput
            type="date"
            value={value.custom.from}
            onChange={(e) => e.target.value && onChange({ ...value, custom: { ...value.custom, from: e.target.value } })}
            aria-label="Date de début"
            className="min-w-0 flex-1 desk:h-9 desk:text-[14px] md:w-auto [color-scheme:dark]"
          />
          <span className="text-subtle">→</span>
          <TextInput
            type="date"
            value={value.custom.to}
            onChange={(e) => e.target.value && onChange({ ...value, custom: { ...value.custom, to: e.target.value } })}
            aria-label="Date de fin"
            className="min-w-0 flex-1 desk:h-9 desk:text-[14px] md:w-auto [color-scheme:dark]"
          />
        </div>
      ) : (
        <div className="flex items-center justify-between gap-1">
          <Button size="icon" variant="ghost" onClick={() => shift(-1)} aria-label="Période précédente">
            <ChevronLeft className="size-4" />
          </Button>
          <p className="min-w-0 text-center text-[16px] md:min-w-44 desk:text-[14px] font-medium">{label}</p>
          <Button size="icon" variant="ghost" onClick={() => shift(1)} aria-label="Période suivante">
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
