import type { MacroKey } from '../types/nutrition';

/**
 * Colours of data series, as CSS values that follow the active theme.
 * Use them in `style` / SVG attributes (charts, rings, bars) instead of raw colours.
 */
export interface Tone {
  /** Gradient start and end (rings, bars). */
  from: string;
  to: string;
  /** Solid colour (dots, legends, small marks). */
  solid: string;
}

export const ACCENT_TONE: Tone = { from: 'var(--tone-primary)', to: 'var(--tone-tertiary)', solid: 'var(--color-accent)' };

export const MACRO_TONES: Record<MacroKey, Tone> = {
  calories: ACCENT_TONE,
  protein: { from: 'var(--tone-primary)', to: 'var(--color-data-1)', solid: 'var(--color-data-1)' },
  carbs: { from: 'var(--tone-secondary)', to: 'var(--color-data-2)', solid: 'var(--color-data-2)' },
  fat: {
    from: 'color-mix(in srgb, var(--color-data-3) 55%, var(--tone-primary))',
    to: 'var(--color-data-3)',
    solid: 'var(--color-data-3)',
  },
};
