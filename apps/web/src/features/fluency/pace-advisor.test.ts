import type { PracticeSession } from '@readup/types';
import { buildPaceAdvice } from './pace-advisor';

function makeSession(overrides: Partial<PracticeSession>): PracticeSession {
  return {
    id: 's-1',
    passageId: overrides.id ?? 'p-1',
    passageTitle: 'Sample',
    levelSlug: 'intermediate',
    mode: 'MEASURE',
    status: 'COMPLETED',
    targetWpm: 180,
    wordCount: 250,
    startedAt: '2026-12-06T10:00:00Z',
    completedAt: '2026-12-06T10:03:00Z',
    activeDurationMs: 60000,
    wpm: 185,
    comprehension: 85,
    effectiveWpm: 157,
    correctCount: 3,
    totalQuestions: 3,
    ...overrides,
  };
}

describe('Feature 6.4 Fluency Trends & Learner-Controlled Pace Advice', () => {
  it('separates paced sessions from self-paced Measure baselines and labels 1 read as limited history', () => {
    const advice = buildPaceAdvice({
      activeLevelSlug: 'intermediate',
      currentTargetWpm: 180,
      sessions: [
        makeSession({ id: 'paced-1', mode: 'PACER', wpm: 250 }),
        makeSession({ id: 'flash-1', mode: 'FLASH', wpm: 270 }),
        makeSession({ id: 'meas-1', mode: 'MEASURE', wpm: 180, comprehension: 90 }),
      ],
    });

    expect(advice.comparableCount).toBe(1);
    expect(advice.pacedSeparateCount).toBe(2);
    expect(advice.historyStatus).toBe('limited');
    expect(advice.historyLabel).toContain('Limited history');
    expect(advice.suggestedTargetWpm).toBeNull();
  });

  it('invites a modest +10 WPM increase after 3 comparable self-paced sessions >= 80% comprehension', () => {
    const advice = buildPaceAdvice({
      activeLevelSlug: 'intermediate',
      currentTargetWpm: 180,
      sessions: [
        makeSession({ id: 'm-1', completedAt: '2026-12-04T10:00:00Z', comprehension: 80 }),
        makeSession({ id: 'm-2', completedAt: '2026-12-05T10:00:00Z', comprehension: 90 }),
        makeSession({ id: 'm-3', completedAt: '2026-12-06T10:00:00Z', comprehension: 100 }),
      ],
    });

    expect(advice.historyStatus).toBe('sufficient');
    expect(advice.recommendationKind).toBe('modest-increase');
    expect(advice.suggestedTargetWpm).toBe(190);
  });

  it('suggests slowing down when latest comparable comprehension falls below 60%', () => {
    const advice = buildPaceAdvice({
      activeLevelSlug: 'intermediate',
      currentTargetWpm: 200,
      sessions: [makeSession({ id: 'm-low', comprehension: 40 })],
    });

    expect(advice.recommendationKind).toBe('slow-down');
    expect(advice.suggestedTargetWpm).toBe(180);
  });
});


it('counts only the first observed read of each passage toward a stretch', () => {
  const sessions = ['04', '05', '06'].map(day => makeSession({ id: day, passageId: 'same', completedAt: `2026-12-${day}T12:00:00Z` }));
  const advice = buildPaceAdvice({ sessions, activeLevelSlug: 'intermediate', currentTargetWpm: 180 });
  expect(advice.comparableCount).toBe(1);
  expect(advice.suggestedTargetWpm).toBeNull();
});
