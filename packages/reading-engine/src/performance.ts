export const MIN_ACTIVE_MS = 1_000;
export const MAX_ACTIVE_MS = 4 * 60 * 60 * 1_000;
export const MAX_PLAUSIBLE_WPM = 1_500;
/** Allowance for network latency between the client stopping its clock and the server receiving it. */
export const CLOCK_TOLERANCE_MS = 5_000;

export function calculateWpm(wordCount: number, activeMs: number): number {
  if (wordCount <= 0 || activeMs <= 0) return 0;
  return Math.round(wordCount / (activeMs / 60_000));
}

export function calculateComprehension(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((Math.min(correct, total) / total) * 100);
}

/** Effective Reading Rate: words per minute actually understood. */
export function calculateEffectiveWpm(wpm: number, comprehension: number): number {
  return Math.round((wpm * Math.min(100, Math.max(0, comprehension))) / 100);
}

export type TimingVerdict = { valid: true; wpm: number } | { valid: false; reason: string };

export function validateSessionTiming(input: {
  wordCount: number;
  activeMs: number;
  /** Time elapsed on the server between session start and completion. */
  wallClockMs: number;
}): TimingVerdict {
  const { wordCount, activeMs, wallClockMs } = input;
  if (!Number.isFinite(activeMs) || activeMs < MIN_ACTIVE_MS) {
    return { valid: false, reason: 'Reading time is too short to measure.' };
  }
  if (activeMs > MAX_ACTIVE_MS) {
    return { valid: false, reason: 'Reading time exceeds the four-hour session limit.' };
  }
  if (activeMs > wallClockMs + CLOCK_TOLERANCE_MS) {
    return { valid: false, reason: 'Reported reading time is longer than the session itself.' };
  }
  const wpm = calculateWpm(wordCount, activeMs);
  if (wpm > MAX_PLAUSIBLE_WPM) {
    return { valid: false, reason: `A speed of ${wpm} WPM is not plausible for a full read.` };
  }
  return { valid: true, wpm };
}
