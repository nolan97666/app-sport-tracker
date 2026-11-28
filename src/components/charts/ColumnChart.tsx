import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS_TICK, CHART } from './chartTheme';
import { ChartTooltip } from './ChartTooltip';

interface ColumnChartProps<T extends object> {
  data: T[];
  xKey: string;
  yKey: string;
  formatValue: (value: number) => string;
  /** Axis tick format (defaults to `formatValue`); keep it short. */
  formatTick?: (value: number) => string;
  /** Whole numbers only on the axis (counts). */
  integer?: boolean;
  /** Tooltip title from the datum. */
  title?: (datum: T) => string;
  height?: number;
}

/** Single-series columns: ≤ 24px, rounded data-end, square baseline. */
export function ColumnChart<T extends object>({
  data,
  xKey,
  yKey,
  formatValue,
  formatTick = formatValue,
  integer = false,
  title,
  height = 220,
}: ColumnChartProps<T>) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data as Record<string, unknown>[]} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={AXIS_TICK} minTickGap={16} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            width={48}
            tickFormatter={(v: number) => formatTick(v)}
            allowDecimals={!integer}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.04)' }}
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload}
                label={props.label}
                format={formatValue}
                title={title ? (d) => title(d as T) : undefined}
              />
            )}
          />
          <Bar dataKey={yKey} fill={CHART.accent} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
