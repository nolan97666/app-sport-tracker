const numberFormatters = new Map<number, Intl.NumberFormat>();

/** French number formatting ("1 640", "62,5"). */
export function formatNumber(value: number, maxDecimals = 1): string {
  let formatter = numberFormatters.get(maxDecimals);
  if (!formatter) {
    formatter = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: maxDecimals });
    numberFormatters.set(maxDecimals, formatter);
  }
  return formatter.format(value);
}

/** Compact large values: 12 900 → "12,9 k". */
export function formatCompact(value: number): string {
  if (Math.abs(value) >= 10_000) return `${formatNumber(value / 1000, 1)} k`;
  return formatNumber(value, 0);
}

/** Signed value: "+2,5", "−1". */
export function formatSigned(value: number, maxDecimals = 1): string {
  if (value === 0) return '0';
  const sign = value > 0 ? '+' : '−';
  return `${sign}${formatNumber(Math.abs(value), maxDecimals)}`;
}

/** 75 → "1 h 15", 40 → "40 min". */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}

/** Parses a user-typed number ("62,5" or "62.5"). Empty → null. */
export function parseDecimal(raw: string): number | null {
  const normalized = raw.replace(',', '.').trim();
  if (normalized === '') return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** Percentage change, or null when the base is 0. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${formatNumber(count, 0)} ${count > 1 ? plural : singular}`;
}
