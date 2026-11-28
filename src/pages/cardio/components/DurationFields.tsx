import { inputClass } from '../../../components/ui/Field';
import { cn } from '../../../utils/cn';

export interface DurationParts {
  h: string;
  m: string;
  s: string;
}

export function partsFromSeconds(total: number): DurationParts {
  return {
    h: total >= 3600 ? String(Math.floor(total / 3600)) : '',
    m: String(Math.floor((total % 3600) / 60)),
    s: total % 60 ? String(total % 60) : '',
  };
}

export function secondsFromParts({ h, m, s }: DurationParts): number {
  return (Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0);
}

const UNITS: ReadonlyArray<{ key: keyof DurationParts; suffix: string; label: string; max: number }> = [
  { key: 'h', suffix: 'h', label: 'Heures', max: 99 },
  { key: 'm', suffix: 'min', label: 'Minutes', max: 59 },
  { key: 's', suffix: 's', label: 'Secondes', max: 59 },
];

/** Duration typed as hours / minutes / seconds. */
export function DurationFields({ value, onChange, invalid }: { value: DurationParts; onChange: (v: DurationParts) => void; invalid?: boolean }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="Durée">
      {UNITS.map(({ key, suffix, label, max }) => (
        <div key={key} className="relative">
          <input
            type="text"
            inputMode="numeric"
            aria-label={label}
            value={value[key]}
            placeholder="0"
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, '').slice(0, 2);
              if (next === '' || Number(next) <= max) onChange({ ...value, [key]: next });
            }}
            className={cn(inputClass, 'pr-10 tabular-nums', invalid && 'border-danger')}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[13px] text-subtle">{suffix}</span>
        </div>
      ))}
    </div>
  );
}
