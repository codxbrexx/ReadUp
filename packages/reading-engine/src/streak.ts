const DAY_MS = 86_400_000;

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Calendar day (YYYY-MM-DD) of `date` in `timeZone`. Falls back to UTC for unknown zones. */
export function toDayKey(date: Date, timeZone = 'UTC'): string {
  const zone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function dayNumber(dayKey: string): number {
  const [y, m, d] = dayKey.split('-').map(Number);
  return Math.round(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1) / DAY_MS);
}

export function addDays(dayKey: string, days: number): string {
  return new Date((dayNumber(dayKey) + days) * DAY_MS).toISOString().slice(0, 10);
}

export interface Streaks {
  current: number;
  longest: number;
}

/**
 * Consecutive active days. The current streak stays alive through the day after the last
 * activity so a learner who practised yesterday still sees it this morning.
 */
export function computeStreaks(activeDayKeys: Iterable<string>, todayKey: string): Streaks {
  const days = [...new Set(activeDayKeys)].map(dayNumber).sort((a, b) => a - b);
  if (days.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = days[i] === (days[i - 1] ?? Number.NaN) + 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  const today = dayNumber(todayKey);
  const last = days[days.length - 1] ?? Number.NaN;
  const current = today - last <= 1 && today - last >= 0 ? run : 0;
  return { current, longest };
}
