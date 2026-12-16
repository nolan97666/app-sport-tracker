import { cn } from '../../utils/cn';

interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

/** iOS-style segmented control: fills the width on phones. Keep labels short (they never scroll there). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('glass-subtle flex w-full rounded-full p-0.5 [scrollbar-width:none] md:inline-flex md:w-auto md:max-w-full md:overflow-x-auto', className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'hit h-10 min-w-0 flex-auto rounded-full px-1.5 text-[14px] font-medium whitespace-nowrap transition-[background-color,color] duration-200 ease-apple md:shrink-0 md:px-3.5 desk:h-8 desk:text-[13px]',
              active ? 'bg-white/[0.13] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_6px_16px_-8px_rgb(0_0_0/0.6)]' : 'text-muted hover:text-fg',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
