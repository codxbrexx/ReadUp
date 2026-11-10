import { READING_LEVELS, type LevelSlug } from '@readup/reading-engine';

/** "03:07" for clocks; hours are added only when needed. */
export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Human duration for summaries: "45 s", "3 min", "1 h 20 min". */
export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en').format(value);
}

/** "today", "tomorrow", "in 3 days", "2 days ago" relative to now. */
export function formatRelativeDay(iso: string, now: Date = new Date()): string {
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(new Date(iso)) - startOfDay(now)) / 86_400_000);
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(days, 'day');
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}

export function levelName(slug: LevelSlug): string {
  return READING_LEVELS.find((level) => level.slug === slug)?.name ?? slug;
}

/** Whole minutes of reading, without claiming "0 min" for a short session. */
export function formatMinutes(minutes: number, hasSessions: boolean): string {
  return minutes === 0 && hasSessions ? 'under 1 min' : `${formatNumber(minutes)} min`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}
