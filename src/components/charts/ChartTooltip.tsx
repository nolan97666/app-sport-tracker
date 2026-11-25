import type { ReactNode } from 'react';

interface TooltipEntry {
  name?: string | number;
  value?: number | string | readonly (number | string)[];
  color?: string;
  dataKey?: string | number | ((obj: unknown) => unknown);
  payload?: Record<string, unknown>;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: readonly TooltipEntry[];
  label?: ReactNode;
  /** Formats each value. */
  format: (value: number, entry: TooltipEntry) => string;
  /** Optional title override, from the hovered datum. */
  title?: (datum: Record<string, unknown>) => ReactNode;
}

/** Tooltip card shared by every chart. Text uses text tokens, a swatch carries identity. */
export function ChartTooltip({ active, payload, label, format, title }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const datum = payload[0]?.payload ?? {};
  const showSwatch = payload.length > 1;

  return (
    <div className="min-w-36 rounded-xl border border-hairline-strong bg-surface-raised/95 px-3 py-2.5 shadow-xl backdrop-blur-md">
      <p className="mb-1.5 text-[12px] font-medium text-muted">{title ? title(datum) : label}</p>
      <div className="flex flex-col gap-1">
        {payload.map((entry, index) => (
          <p key={index} className="flex items-center gap-2 text-[13px]">
            {showSwatch && <span className="size-2 rounded-full" style={{ background: entry.color }} aria-hidden />}
            {showSwatch && <span className="text-muted">{entry.name}</span>}
            <span className="ml-auto font-semibold tabular-nums text-fg">{format(Number(entry.value), entry)}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
