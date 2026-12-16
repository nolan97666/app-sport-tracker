import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS_TICK, CHART } from '../../../components/charts/chartTheme';
import { ChartTooltip } from '../../../components/charts/ChartTooltip';
import { MUSCLE_LABELS } from '../../../data/exercises/labels';
import type { MuscleSets } from '../../../domain/strength/stats';
import { formatNumber } from '../../../utils/format';

/** Sets per muscle group: primary and secondary sets stacked, with a legend. */
export function MuscleSetsChart({ rows, includeSecondary }: { rows: MuscleSets[]; includeSecondary: boolean }) {
  const data = rows
    .filter((r) => r.primary > 0 || (includeSecondary && r.secondary > 0))
    .map((r) => ({ name: MUSCLE_LABELS[r.muscle], primary: r.primary, secondary: includeSecondary ? r.secondary : 0 }));

  if (!data.length) return <p className="py-10 text-center text-[14px] text-subtle">Aucune série sur cette période.</p>;

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-4 text-[12px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: CHART.primary }} aria-hidden />
          Séries en muscle principal
        </span>
        {includeSecondary && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: CHART.secondary }} aria-hidden />
            Séries en muscle secondaire
          </span>
        )}
      </div>
      <div style={{ height: Math.max(160, data.length * 34 + 24) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap={8}>
            <CartesianGrid horizontal={false} stroke={CHART.grid} />
            <XAxis type="number" tickLine={false} axisLine={false} tick={AXIS_TICK} allowDecimals={false} />
            <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} tick={{ ...AXIS_TICK, fill: 'var(--color-muted)' }} width={104} />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              content={(props) => (
                <ChartTooltip
                  active={props.active}
                  payload={props.payload}
                  label={props.label}
                  format={(v) => `${formatNumber(v, 0)} série${v > 1 ? 's' : ''}`}
                />
              )}
            />
            <Bar dataKey="primary" name="Principal" stackId="sets" fill={CHART.primary} maxBarSize={20} stroke={CHART.surface} strokeWidth={2} isAnimationActive={false} />
            {includeSecondary && (
              <Bar
                dataKey="secondary"
                name="Secondaire"
                stackId="sets"
                fill={CHART.secondary}
                maxBarSize={20}
                radius={[0, 4, 4, 0]}
                stroke={CHART.surface}
                strokeWidth={2}
                isAnimationActive={false}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
