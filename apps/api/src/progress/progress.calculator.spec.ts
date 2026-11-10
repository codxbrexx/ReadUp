import type { LevelSlug } from '@readup/reading-engine';
import {
  ACTIVITY_DAYS,
  buildProgressOverview,
  buildRecommendation,
  type CompletedSample,
  type ProgressProfile,
  TREND_SIZE,
} from './progress.calculator';

const NOW = new Date('2026-03-10T12:00:00Z');
const PROFILE: ProgressProfile = {
  timezone: 'UTC',
  dailyGoalMinutes: 10,
  targetWpm: 150,
  levelSlug: 'basic',
};

let counter = 0;
function sample(overrides: Partial<CompletedSample> & { completedAt: Date }): CompletedSample {
  counter += 1;
  return {
    id: `s${counter}`,
    passageTitle: `Passage ${counter}`,
    levelSlug: 'basic',
    activeDurationMs: 60_000,
    wordCount: 150,
    wpm: 150,
    comprehension: 75,
    effectiveWpm: 113,
    ...overrides,
  };
}

const daysAgo = (days: number, hour = 9) => new Date(Date.UTC(2026, 2, 10 - days, hour));

describe('buildProgressOverview', () => {
  it('returns an empty but well-formed overview for a new learner', () => {
    const overview = buildProgressOverview([], PROFILE, NOW);
    expect(overview.summary).toMatchObject({
      totalSessions: 0,
      averageWpm: 0,
      currentStreak: 0,
      today: { minutes: 0, sessions: 0, goalMinutes: 10 },
    });
    expect(overview.activity).toHaveLength(ACTIVITY_DAYS);
    expect(overview.activity.at(-1)?.date).toBe('2026-03-10');
    expect(overview.trend).toEqual([]);
    expect(overview.levels).toEqual([]);
    expect(overview.recommendation.type).toBe('KEEP_GOING');
  });

  it('aggregates totals, averages, today and streaks', () => {
    const sessions = [
      sample({
        completedAt: daysAgo(0, 10),
        wpm: 200,
        comprehension: 100,
        effectiveWpm: 200,
        activeDurationMs: 90_000,
      }),
      sample({
        completedAt: daysAgo(0, 8),
        wpm: 100,
        comprehension: 50,
        effectiveWpm: 50,
        activeDurationMs: 30_000,
      }),
      sample({ completedAt: daysAgo(1), wpm: 150, comprehension: 75, effectiveWpm: 113 }),
      sample({ completedAt: daysAgo(5), wpm: 120, comprehension: 80, effectiveWpm: 96 }),
    ];
    const { summary } = buildProgressOverview(sessions, PROFILE, NOW);
    expect(summary).toMatchObject({
      totalSessions: 4,
      totalWords: 600,
      totalMinutes: 4,
      averageWpm: 143,
      bestWpm: 200,
      averageComprehension: 76,
      currentStreak: 2,
      longestStreak: 2,
      today: { minutes: 2, sessions: 2, goalMinutes: 10 },
    });
  });

  it('counts days in the learner time zone', () => {
    // 20:30 UTC on 9 March is 01:30 on 10 March in Karachi (UTC+5).
    const sessions = [sample({ completedAt: new Date('2026-03-09T20:30:00Z') })];
    const utc = buildProgressOverview(sessions, PROFILE, NOW);
    const karachi = buildProgressOverview(sessions, { ...PROFILE, timezone: 'Asia/Karachi' }, NOW);
    expect(utc.summary.today.sessions).toBe(0);
    expect(karachi.summary.today.sessions).toBe(1);
  });

  it('keeps the trend chronological and capped', () => {
    const sessions = Array.from({ length: TREND_SIZE + 5 }, (_, i) =>
      sample({ completedAt: daysAgo(i), wpm: 300 - i }),
    );
    const { trend } = buildProgressOverview(sessions, PROFILE, NOW);
    expect(trend).toHaveLength(TREND_SIZE);
    expect(trend.at(-1)?.wpm).toBe(300);
    expect(trend[0]?.wpm).toBe(300 - (TREND_SIZE - 1));
  });

  it('breaks results down by level in level order', () => {
    const sessions = [
      sample({ completedAt: daysAgo(0), levelSlug: 'advanced', wpm: 250 }),
      sample({ completedAt: daysAgo(1), levelSlug: 'starter', wpm: 90 }),
      sample({ completedAt: daysAgo(2), levelSlug: 'starter', wpm: 110 }),
    ];
    const { levels } = buildProgressOverview(sessions, PROFILE, NOW);
    expect(levels.map((l) => [l.levelSlug, l.sessions, l.averageWpm])).toEqual([
      ['starter', 2, 100],
      ['advanced', 1, 250],
    ]);
  });
});

describe('buildRecommendation', () => {
  const strong = (level: LevelSlug) =>
    sample({ completedAt: NOW, levelSlug: level, wpm: 200, comprehension: 90 });

  it('offers the next level after three strong sessions at the learner level', () => {
    const result = buildRecommendation([strong('basic'), strong('basic'), strong('basic')], 'basic', PROFILE);
    expect(result.recommendation.type).toBe('LEVEL_UP');
    expect(result.nextLevel?.slug).toBe('intermediate');
  });

  it('does not promote a learner for mastering an easier level', () => {
    const result = buildRecommendation(
      [strong('starter'), strong('starter'), strong('starter')],
      'starter',
      PROFILE,
    );
    expect(result.recommendation.type).toBe('SPEED_UP');
    expect(result.nextLevel).toBeNull();
  });

  it('only considers sessions at the level being judged', () => {
    const result = buildRecommendation(
      [strong('basic'), sample({ completedAt: NOW, levelSlug: 'advanced', comprehension: 20 })],
      'basic',
      PROFILE,
    );
    expect(result.recommendation.type).toBe('SPEED_UP');
  });
});
