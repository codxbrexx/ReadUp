import {
  calculateComprehension,
  calculateEffectiveWpm,
  calculateWpm,
  validateSessionTiming,
} from './performance';
import { clampTargetWpm, recommendNextStep } from './recommendation';
import { isMastered, scheduleReview } from './spaced-repetition';
import { addDays, computeStreaks, isValidTimeZone, toDayKey } from './streak';

describe('performance metrics', () => {
  it('computes WPM from active time', () => {
    expect(calculateWpm(300, 90_000)).toBe(200);
    expect(calculateWpm(0, 1000)).toBe(0);
    expect(calculateWpm(100, 0)).toBe(0);
  });

  it('computes comprehension as a whole percentage', () => {
    expect(calculateComprehension(2, 3)).toBe(67);
    expect(calculateComprehension(5, 3)).toBe(100);
    expect(calculateComprehension(0, 0)).toBe(0);
  });

  it('computes effective reading rate', () => {
    expect(calculateEffectiveWpm(250, 80)).toBe(200);
    expect(calculateEffectiveWpm(250, 150)).toBe(250);
  });
});

describe('validateSessionTiming', () => {
  const base = { wordCount: 200, wallClockMs: 120_000 };

  it('accepts a realistic session', () => {
    expect(validateSessionTiming({ ...base, activeMs: 60_000 })).toEqual({ valid: true, wpm: 200 });
  });

  it('rejects sessions that are too short', () => {
    expect(validateSessionTiming({ ...base, activeMs: 500 }).valid).toBe(false);
  });

  it('rejects sessions longer than four hours', () => {
    expect(validateSessionTiming({ ...base, activeMs: 5 * 3_600_000, wallClockMs: 6 * 3_600_000 }).valid).toBe(false);
  });

  it('rejects active time longer than the session', () => {
    expect(validateSessionTiming({ ...base, activeMs: 130_000 }).valid).toBe(false);
  });

  it('tolerates small clock differences', () => {
    expect(validateSessionTiming({ ...base, activeMs: 123_000 }).valid).toBe(true);
  });

  it('rejects implausible speeds', () => {
    expect(validateSessionTiming({ wordCount: 2000, wallClockMs: 60_000, activeMs: 30_000 })).toMatchObject({ valid: false });
  });
});

describe('recommendNextStep', () => {
  const base = { currentTargetWpm: 200, benchmarkWpm: 180, hasHigherLevel: true };

  it('asks for a first session when there is no history', () => {
    expect(recommendNextStep({ ...base, recentAtLevel: [] }).type).toBe('KEEP_GOING');
  });

  it('slows down when comprehension is low, even if fast', () => {
    const result = recommendNextStep({ ...base, recentAtLevel: [{ wpm: 400, comprehension: 50 }] });
    expect(result).toMatchObject({ type: 'SLOW_DOWN', targetWpm: 180, levelUp: false });
  });

  it('levels up after three strong sessions above benchmark', () => {
    const strong = { wpm: 200, comprehension: 90 };
    expect(recommendNextStep({ ...base, recentAtLevel: [strong, strong, strong] })).toMatchObject({
      type: 'LEVEL_UP',
      levelUp: true,
      targetWpm: 200,
    });
  });

  it('does not level up at the top level', () => {
    const strong = { wpm: 200, comprehension: 90 };
    expect(recommendNextStep({ ...base, hasHigherLevel: false, recentAtLevel: [strong, strong, strong] }).type).toBe('SPEED_UP');
  });

  it('speeds up after one strong session', () => {
    expect(recommendNextStep({ ...base, recentAtLevel: [{ wpm: 150, comprehension: 85 }] })).toMatchObject({
      type: 'SPEED_UP',
      targetWpm: 220,
    });
  });

  it('keeps going at the maximum pace', () => {
    expect(
      recommendNextStep({ ...base, currentTargetWpm: 1000, hasHigherLevel: false, recentAtLevel: [{ wpm: 900, comprehension: 100 }] }).type,
    ).toBe('KEEP_GOING');
  });

  it('builds a speed-up on the measured speed when it is above the training pace', () => {
    expect(recommendNextStep({ ...base, currentTargetWpm: 150, recentAtLevel: [{ wpm: 300, comprehension: 90 }] })).toMatchObject({
      type: 'SPEED_UP',
      targetWpm: 330,
    });
  });

  it('builds a slow-down on the measured speed when it is below the training pace', () => {
    expect(recommendNextStep({ ...base, recentAtLevel: [{ wpm: 120, comprehension: 40 }] })).toMatchObject({
      type: 'SLOW_DOWN',
      targetWpm: 110,
    });
  });

  it('keeps going for middling comprehension', () => {
    expect(recommendNextStep({ ...base, recentAtLevel: [{ wpm: 150, comprehension: 70 }] }).type).toBe('KEEP_GOING');
  });

  it('clamps target pace to the supported range', () => {
    expect(clampTargetWpm(12)).toBe(60);
    expect(clampTargetWpm(5000)).toBe(1000);
    expect(clampTargetWpm(234)).toBe(230);
  });
});

describe('scheduleReview', () => {
  const now = new Date('2026-01-01T00:00:00Z');

  it('promotes on a correct answer', () => {
    const result = scheduleReview(1, true, now);
    expect(result.box).toBe(2);
    expect(result.nextReviewAt.toISOString()).toBe('2026-01-03T00:00:00.000Z');
  });

  it('caps at box 5', () => {
    expect(scheduleReview(5, true, now).box).toBe(5);
    expect(isMastered(5)).toBe(true);
    expect(isMastered(4)).toBe(false);
  });

  it('resets to box 1 on a miss', () => {
    const result = scheduleReview(4, false, now);
    expect(result.box).toBe(1);
    expect(result.nextReviewAt.toISOString()).toBe('2026-01-02T00:00:00.000Z');
  });

  it('sanitises out-of-range boxes', () => {
    expect(scheduleReview(0, true, now).box).toBe(2);
  });
});

describe('streaks', () => {
  it('formats day keys in a time zone', () => {
    const lateUtc = new Date('2026-03-10T23:30:00Z');
    expect(toDayKey(lateUtc, 'UTC')).toBe('2026-03-10');
    expect(toDayKey(lateUtc, 'Asia/Karachi')).toBe('2026-03-11');
    expect(toDayKey(lateUtc, 'Not/AZone')).toBe('2026-03-10');
    expect(isValidTimeZone('Europe/London')).toBe(true);
  });

  it('adds days across month boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('returns zeros without activity', () => {
    expect(computeStreaks([], '2026-01-10')).toEqual({ current: 0, longest: 0 });
  });

  it('counts a streak that includes today', () => {
    expect(computeStreaks(['2026-01-08', '2026-01-09', '2026-01-10', '2026-01-10'], '2026-01-10')).toEqual({ current: 3, longest: 3 });
  });

  it('keeps the streak alive through the next day', () => {
    expect(computeStreaks(['2026-01-08', '2026-01-09'], '2026-01-10').current).toBe(2);
  });

  it('breaks the streak after a missed day but remembers the longest', () => {
    expect(computeStreaks(['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-07'], '2026-01-10')).toEqual({ current: 0, longest: 3 });
  });
});
