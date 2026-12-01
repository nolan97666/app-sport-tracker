import { useEffect, useState } from 'react';
import { cn } from '../../../utils/cn';
import { parseDecimal } from '../../../utils/format';

interface DecimalCellProps {
  /** Width utility (defaults to full width of its cell). */
  width?: string;
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
  label: string;
  allowDecimals?: boolean;
  className?: string;
}

const toText = (value: number | null) => (value === null ? '' : String(value).replace('.', ','));

/**
 * Compact numeric input for the sets table.
 * Keeps the typed text (e.g. "62,") while exposing a parsed number.
 */
export function DecimalCell({ value, onChange, placeholder, label, allowDecimals = true, className, width = 'w-full' }: DecimalCellProps) {
  const [text, setText] = useState(toText(value));

  // Sync when the value changes from outside (e.g. filled from the previous session).
  // `text` is deliberately not a dependency: typing must not be overwritten.
  useEffect(() => {
    if (parseDecimal(text) !== value) setText(toText(value));
  }, [value]);

  return (
    <input
      type="text"
      inputMode={allowDecimals ? 'decimal' : 'numeric'}
      autoComplete="off"
      enterKeyHint="done"
      aria-label={label}
      value={text}
      placeholder={placeholder}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const next = e.target.value;
        const pattern = allowDecimals ? /^\d{0,4}([.,]\d{0,2})?$/ : /^\d{0,4}$/;
        if (!pattern.test(next)) return;
        setText(next);
        onChange(parseDecimal(next));
      }}
      className={cn(
        width,
        'h-12 min-w-0 rounded-xl bg-white/[0.07] px-1 text-center text-[18px] font-medium tabular-nums text-fg outline-none transition-colors placeholder:text-subtle/80 focus:bg-white/[0.12] desk:h-9 desk:rounded-lg desk:text-[15px]',
        className,
      )}
    />
  );
}
