import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS_TICK, CHART } from './chartTheme';
import { ChartTooltip } from './ChartTooltip';

export interface TrendPoint {
  /** Unique key (ISO date or id). */
  key: string;
  label: string;
  value: number;
  /** Optional extra line shown in the tooltip title. */
  caption?: string;
}

interface TrendChartProps {
  data: TrendPoint[];
  formatValue: (value: number) => string;
  height?: number;
  /** Starts the y-axis at 0 (volumes) instead of fitting the data (weights). */
  zeroBased?: boolean;
  /** Fixed y-axis bounds (e.g. a 1–5 scale). Takes precedence over `zeroBased`. */
  domain?: [number, number];
}

/** Single-series evolution over time: 2px line, soft wash, crosshair tooltip. */
export function TrendChart({ data, formatValue, height = 240, zeroBased = false, domain }: TrendChartProps) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="trend-wash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.accent} stopOpacity={0.16} />
              <stop offset="100%" stopColor={CHART.accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={CHART.grid} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS_TICK} minTickGap={28} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={AXIS_TICK}
            width={48}
            domain={domain ?? (zeroBased ? [0, 'auto'] : ['auto', 'auto'])}
            ticks={domain ? Array.from({ length: domain[1] - domain[0] + 1 }, (_, i) => domain[0] + i) : undefined}
            tickFormatter={(v: number) => formatValue(v)}
            allowDecimals
          />
          <Tooltip
            cursor={{ stroke: CHART.cursor, strokeWidth: 1 }}
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={props.payload}
                label={props.label}
                format={formatValue}
                title={(d) => (
                  <>
                    {String(d.label)}
                    {d.caption ? <span className="block text-subtle">{String(d.caption)}</span> : null}
                  </>
                )}
              />
            )}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={CHART.accent}
            strokeWidth={2}
            fill="url(#trend-wash)"
            dot={{ r: 4, fill: CHART.accent, stroke: CHART.surface, strokeWidth: 2 }}
            activeDot={{ r: 6, fill: CHART.accent, stroke: CHART.surface, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
