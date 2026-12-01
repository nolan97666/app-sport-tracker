/**
 * Chart colors. Recharts needs raw values (not Tailwind classes).
 * The two-step pair was validated for colour-blind separation and contrast
 * on the dark surface (dataviz palette validator).
 */
export const CHART = {
  accent: '#c6f36b',
  /** Primary-muscle sets (stacked charts). */
  primary: '#7ba332',
  /** Secondary-muscle sets (stacked charts). */
  secondary: '#4f6e22',
  surface: '#111113',
  grid: 'rgba(255,255,255,0.06)',
  axis: '#6e6e73',
  cursor: 'rgba(255,255,255,0.14)',
} as const;

export const AXIS_TICK = { fill: '#8e939d', fontSize: 12 } as const;

/** Shared value axis: narrow enough to leave the width to the data on a phone. */
export const Y_AXIS = { width: 42, tickCount: 4, tickLine: false, axisLine: false, tick: AXIS_TICK } as const;
