// src/common/util/date.util.ts
/**
 * Date utilities: addMonths with end-of-month safety, start/end of day,
 * ISO helpers without external libs.
 */

export function toDate(input: Date | string | number): Date {
  if (input instanceof Date) return new Date(input.getTime());
  if (typeof input === 'string' || typeof input === 'number') return new Date(input);
  throw new TypeError('Invalid date input');
}

/** Clamp day to the last valid day of target month. */
function clampDay(year: number, monthIndex: number, desiredDay: number): number {
  // monthIndex: 0-11
  const lastDay = new Date(year, monthIndex + 1, 0).getDate(); // day 0 → last of prev month
  return Math.min(desiredDay, lastDay);
}

/**
 * Adds `months` to a date, preserving day where possible.
 * If the target month has fewer days, clamps to its last valid day.
 * NOTE: operates in local time (consistent with JS Date semantics).
 */
export function addMonths(base: Date | string | number, months: number): Date {
  const d = toDate(base);
  const y = d.getFullYear();
  const m = d.getMonth();
  const day = d.getDate();

  const targetMonthIndex = m + months;
  const targetYear = y + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;

  const safeDay = clampDay(targetYear, normalizedMonth, day);
  const out = new Date(d.getTime());
  out.setFullYear(targetYear, normalizedMonth, safeDay); // uses setMonth/setFullYear overflow rules
  return out;
}

/** Start of day (local). */
export function startOfDay(base: Date | string | number): Date {
  const d = toDate(base);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** End of day (local). */
export function endOfDay(base: Date | string | number): Date {
  const d = toDate(base);
  d.setHours(23, 59, 59, 999);
  return d;
}

/** YYYY-MM-DD in local time. */
export function formatYmdLocal(base: Date | string | number): string {
  const d = toDate(base);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** YYYY-MM-DD from UTC (toISOString slice). */
export function formatYmdUtc(base: Date | string | number): string {
  const d = toDate(base);
  return d.toISOString().slice(0, 10);
}
