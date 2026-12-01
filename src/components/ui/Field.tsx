import { ChevronDown } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

/** 16px text on touch screens: below that, Safari zooms into the focused field. */
export const inputClass =
  'h-12 w-full rounded-2xl border border-hairline bg-surface-raised px-4 text-[16px] desk:h-11 desk:rounded-xl desk:px-3.5 desk:text-[15px] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.04)] placeholder:text-subtle outline-none transition-[border-color,background-color] focus:border-accent/45 focus:bg-surface-hover';

interface FieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}

/** Label + control wrapper. */
export function Field({ label, hint, children, className }: FieldProps) {
  return (
    <label className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span className="text-[13px] font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="text-[12px] text-subtle">{hint}</span>}
    </label>
  );
}

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputClass, 'h-auto min-h-20 resize-y py-2.5', className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block min-w-0">
      <select className={cn(inputClass, 'appearance-none truncate pr-10', className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
    </span>
  );
}

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
}

/**
 * Decimal input accepting "62,5" or "62.5". Value is kept as text
 * while typing; parse it with `parseDecimal` when saving.
 */
export function NumberInput({ value, onChange, suffix, className, ...props }: NumberInputProps) {
  return (
    <div className="relative">
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          if (/^\d*[.,]?\d*$/.test(next)) onChange(next);
        }}
        className={cn(inputClass, 'tabular-nums', suffix && 'pr-11', className)}
        {...props}
      />
      {suffix && (
        <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-[13px] text-subtle">
          {suffix}
        </span>
      )}
    </div>
  );
}
