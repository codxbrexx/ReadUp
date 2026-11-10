import {
  addDays,
  computeStreaks,
  type LevelSlug,
  READING_LEVELS,
  type Recommendation,
  recommendNextStep,
  toDayKey,
} from '@readup/reading-engine';
import type { ActivityDay, LevelStats, ProgressOverview, ReadingLevel, TrendPoint } from '@readup/types';

export const TREND_SIZE = 20;
export const ACTIVITY_DAYS = 30;

export interface CompletedSample {
  id: string;
  passageTitle: string;
  levelSlug: LevelSlug;
  completedAt: Date;
  activeDurationMs: number;
  wordCount: number;
  wpm: number;
  comprehension: number;
  effectiveWpm: number;
}

export interface ProgressProfile {
  timezone: string;
  dailyGoalMinutes: number;
  targetWpm: number;
  levelSlug: LevelSlug;
}

const minutes = (ms: number) => Math.round(ms / 6_000) / 10;
const mean = (values: number[]) =>
  values.length === 0 ? 0 : Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);

export function levelBySlug(slug: LevelSlug): ReadingLevel {
  const level = READING_LEVELS.find((l) => l.slug === slug) ?? READING_LEVELS[0]!;
  return { ...level };
}

export function nextLevel(slug: LevelSlug): ReadingLevel | null {
  const level = READING_LEVELS.find((l) => l.order === levelBySlug(slug).order + 1);
  return level ? { ...level } : null;
}

/**
 * Advice for the level a session was read at. Levelling up is only offered when the next
 * level is above the user's current one, so reading an easier passage never "promotes" them.
 */
export function buildRecommendation(
  sessions: CompletedSample[],
  levelSlug: LevelSlug,
  profile: ProgressProfile,
): { recommendation: Recommendation; nextLevel: ReadingLevel | null } {
  const level = levelBySlug(levelSlug);
  const candidate = nextLevel(levelSlug);
  const hasHigherLevel = candidate !== null && candidate.order > levelBySlug(profile.levelSlug).order;
  const recommendation = recommendNextStep({
    recentAtLevel: sessions
      .filter((s) => s.levelSlug === levelSlug)
      .map((s) => ({ wpm: s.wpm, comprehension: s.comprehension })),
    currentTargetWpm: profile.targetWpm,
    benchmarkWpm: level.benchmarkWpm,
    hasHigherLevel,
  });
  return { recommendation, nextLevel: recommendation.levelUp ? candidate : null };
}

/** All analytics derive from completed sessions (sorted most recent first). */
export function buildProgressOverview(
  sessions: CompletedSample[],
  profile: ProgressProfile,
  now: Date,
): ProgressOverview {
  const todayKey = toDayKey(now, profile.timezone);
  const dayOf = (s: CompletedSample) => toDayKey(s.completedAt, profile.timezone);

  const byDay = new Map<string, { ms: number; sessions: number }>();
  for (const session of sessions) {
    const key = dayOf(session);
    const entry = byDay.get(key) ?? { ms: 0, sessions: 0 };
    entry.ms += session.activeDurationMs;
    entry.sessions += 1;
    byDay.set(key, entry);
  }

  const streaks = computeStreaks(byDay.keys(), todayKey);
  const today = byDay.get(todayKey) ?? { ms: 0, sessions: 0 };

  const activity: ActivityDay[] = Array.from({ length: ACTIVITY_DAYS }, (_, i) => {
    const date = addDays(todayKey, i - (ACTIVITY_DAYS - 1));
    const entry = byDay.get(date);
    return { date, minutes: entry ? minutes(entry.ms) : 0, sessions: entry?.sessions ?? 0 };
  });

  const trend: TrendPoint[] = sessions
    .slice(0, TREND_SIZE)
    .reverse()
    .map((s) => ({
      sessionId: s.id,
      completedAt: s.completedAt.toISOString(),
      passageTitle: s.passageTitle,
      wpm: s.wpm,
      comprehension: s.comprehension,
      effectiveWpm: s.effectiveWpm,
    }));

  const levels: LevelStats[] = READING_LEVELS.map((level) => {
    const atLevel = sessions.filter((s) => s.levelSlug === level.slug);
    return {
      levelSlug: level.slug,
      sessions: atLevel.length,
      averageWpm: mean(atLevel.map((s) => s.wpm)),
      averageComprehension: mean(atLevel.map((s) => s.comprehension)),
    };
  }).filter((stats) => stats.sessions > 0);

  return {
    summary: {
      totalSessions: sessions.length,
      totalWords: sessions.reduce((sum, s) => sum + s.wordCount, 0),
      totalMinutes: Math.round(sessions.reduce((sum, s) => sum + s.activeDurationMs, 0) / 60_000),
      averageWpm: mean(sessions.map((s) => s.wpm)),
      bestWpm: sessions.reduce((best, s) => Math.max(best, s.wpm), 0),
      averageComprehension: mean(sessions.map((s) => s.comprehension)),
      averageEffectiveWpm: mean(sessions.map((s) => s.effectiveWpm)),
      currentStreak: streaks.current,
      longestStreak: streaks.longest,
      today: { minutes: minutes(today.ms), sessions: today.sessions, goalMinutes: profile.dailyGoalMinutes },
    },
    trend,
    activity,
    levels,
    recommendation: buildRecommendation(sessions, profile.levelSlug, profile).recommendation,
  };
}
