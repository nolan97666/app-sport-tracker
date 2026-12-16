import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS_TICK, CHART, Y_AXIS } from './chartTheme';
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
        <BarChart data={data as Record<string, unknown>[]} margin={{ top: 8, right: 8, left: -4, bottom: 0 }} barCategoryGap="20%">
          <defs>
            <linearGradient id="column-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.to} />
              <stop offset="100%" stopColor={CHART.from} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={AXIS_TICK} minTickGap={16} tickMargin={8} />
          <YAxis
            {...Y_AXIS}
            tickFormatter={(v: number) => formatTick(v)}
            allowDecimals={!integer}
          />
          <Tooltip
            cursor={{ fill: 'rgba(255,255,255,0.05)', radius: 6 }}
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
          <Bar dataKey={yKey} fill="url(#column-fill)" radius={[6, 6, 2, 2]} maxBarSize={24} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
