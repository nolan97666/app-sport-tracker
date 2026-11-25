/**
 * Date helpers. Calendar days are stored as local ISO strings ("YYYY-MM-DD")
 * to avoid timezone shifts between saving and reading.
 */

const longDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const fullDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const shortDateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const shortDateYearFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const monthYearFormatter = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
const weekdayShortFormatter = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });

export const WEEKDAY_INITIALS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** e.g. "Mardi 24 novembre" */
export function formatLongDate(date: Date): string {
  return capitalize(longDateFormatter.format(date));
}

/** e.g. "Mardi 24 novembre 2026" */
export function formatFullDate(date: Date): string {
  return capitalize(fullDateFormatter.format(date));
}

/** e.g. "24 nov." — adds the year when it differs from the current one. */
export function formatShortDate(date: Date): string {
  return date.getFullYear() === new Date().getFullYear()
    ? shortDateFormatter.format(date)
    : shortDateYearFormatter.format(date);
}

/** e.g. "Novembre 2026" */
export function formatMonthYear(date: Date): string {
  return capitalize(monthYearFormatter.format(date));
}

/** e.g. "Mar." */
export function formatWeekdayShort(date: Date): string {
  return capitalize(weekdayShortFormatter.format(date));
}

/** Greeting adapted to the time of day. */
export function getGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 5) return 'Bonne nuit';
  if (hour < 18) return 'Bonjour';
  return 'Bonsoir';
}

/* ---------- ISO day strings ---------- */

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function todayISO(): string {
  return toISODate(new Date());
}

/* ---------- Arithmetic ---------- */

export function addDays(date: Date, amount: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addMonths(date: Date, amount: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  // Keep the day when possible (e.g. 31 → last day of the target month)
  const day = Math.min(date.getDate(), daysInMonth(next));
  next.setDate(day);
  return next;
}

export function daysInMonth(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

/** Monday-based week start. */
export function startOfWeek(date: Date): Date {
  const day = (date.getDay() + 6) % 7; // Monday = 0
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - day);
}

export function isSameDay(a: Date, b: Date): boolean {
  return toISODate(a) === toISODate(b);
}

/** Inclusive number of days between two ISO dates. */
export function daysBetween(fromISO: string, toISO: string): number {
  const ms = parseISODate(toISO).getTime() - parseISODate(fromISO).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

/** All days of the month containing `date`. */
export function getMonthDays(date: Date): Date[] {
  const count = daysInMonth(date);
  return Array.from({ length: count }, (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1));
}

/** Weekday index with Monday = 0. */
export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}
