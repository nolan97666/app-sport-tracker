/**
 * Chart colors. Recharts takes raw values: these are CSS variables, so every chart
 * follows the active theme without re-rendering (SVG resolves var() itself).
 */
export const CHART = {
  accent: 'var(--color-accent)',
  /** Gradient ends of the main series (bars, lines). */
  from: 'var(--tone-primary)',
  to: 'var(--tone-tertiary)',
  /** Primary-muscle sets (stacked charts): the bright step. */
  primary: 'var(--color-accent)',
  /** Secondary-muscle sets (stacked charts): the deep step, clearly darker. */
  secondary: 'color-mix(in srgb, var(--tone-primary) 62%, var(--tone-ink))',
  surface: 'var(--tone-ink-2)',
  grid: 'rgba(255,255,255,0.06)',
  axis: 'var(--color-subtle)',
  cursor: 'rgba(255,255,255,0.16)',
} as const;

export const AXIS_TICK = { fill: 'var(--color-subtle)', fontSize: 12 } as const;

/** Shared value axis: narrow enough to leave the width to the data on a phone. */
export const Y_AXIS = { width: 42, tickCount: 4, tickLine: false, axisLine: false, tick: AXIS_TICK } as const;
