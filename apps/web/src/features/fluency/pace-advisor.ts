import { clampTargetWpm, type LevelSlug } from '@readup/reading-engine';
import type { PracticeSession } from '@readup/types';

export interface PaceAdviceResult {
  comparableCount: number;
  pacedSeparateCount: number;
  historyStatus: 'none' | 'limited' | 'sufficient';
  historyLabel: string;
  recommendationKind: 'collect-baseline' | 'slow-down' | 'modest-increase' | 'steady';
  headline: string;
  reason: string;
  latestWpm: number | null;
  latestComprehension: number | null;
  suggestedTargetWpm: number | null;
}

/**
 * Computes learner-controlled pace advice strictly from comparable self-paced (`MEASURE`) sessions
 * at the learner's active level, keeping guided/paced modes (`PACER`, `FLASH`, `SCROLL`) separate.
 */
export function buildPaceAdvice(input: {
  sessions: PracticeSession[];
  currentTargetWpm: number;
  activeLevelSlug: LevelSlug;
}): PaceAdviceResult {
  const completed = input.sessions
    .filter((s) => s.status === 'COMPLETED' && s.completedAt)
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));

  // A later read of a familiar passage cannot establish transfer to unseen material.
  const seen = new Set<string>();
  const comparable = [...completed].reverse().filter((session) => {
    const familiar = seen.has(session.passageId);
    seen.add(session.passageId);
    return !familiar && session.mode === 'MEASURE' && session.levelSlug === input.activeLevelSlug;
  }).reverse();
  const pacedSeparateCount = completed.filter(
    (s) => s.mode !== 'MEASURE' && s.levelSlug === input.activeLevelSlug,
  ).length;

  const latest = comparable[0] ?? null;
  const latestWpm = latest?.wpm ?? null;
  const latestComprehension = latest?.comprehension ?? null;

  if (comparable.length === 0) {
    return {
      comparableCount: 0,
      pacedSeparateCount,
      historyStatus: 'none',
      historyLabel:
        pacedSeparateCount > 0
          ? `0 self-paced baseline sessions (${pacedSeparateCount} paced session(s) kept separate)`
          : 'No comparable self-paced sessions at this level yet',
      recommendationKind: 'collect-baseline',
      headline: 'Establish a self-paced baseline first',
      reason:
        'Complete a Measure session at your own comfortable pace so speed and understanding can be weighed together.',
      latestWpm: null,
      latestComprehension: null,
      suggestedTargetWpm: null,
    };
  }

  if (latestComprehension !== null && latestComprehension < 60) {
    const easier = clampTargetWpm(input.currentTargetWpm - 20);
    return {
      comparableCount: comparable.length,
      pacedSeparateCount,
      historyStatus: comparable.length < 3 ? 'limited' : 'sufficient',
      historyLabel:
        comparable.length < 3
          ? `Limited history: ${comparable.length} comparable baseline observation(s) (${pacedSeparateCount} paced separate)`
          : `${comparable.length} comparable baseline sessions (${pacedSeparateCount} paced separate)`,
      recommendationKind: 'slow-down',
      headline: 'Slow down or reread in untimed support mode',
      reason: `Recent comprehension was ${latestComprehension}% (below the 60% understanding floor). A lower target pace (${easier} WPM) helps keep meaning clear.`,
      latestWpm,
      latestComprehension,
      suggestedTargetWpm: easier !== input.currentTargetWpm ? easier : null,
    };
  }

  if (comparable.length < 3) {
    return {
      comparableCount: comparable.length,
      pacedSeparateCount,
      historyStatus: 'limited',
      historyLabel: `Limited history: ${comparable.length} comparable baseline observation(s) (${pacedSeparateCount} paced separate)`,
      recommendationKind: 'collect-baseline',
      headline: 'Limited baseline history — gather a few more reads',
      reason:
        'At least three comparable self-paced reads with 80%+ understanding are checked before suggesting any speed increase.',
      latestWpm,
      latestComprehension,
      suggestedTargetWpm: null,
    };
  }

  const lastThree = comparable.slice(0, 3);
  const strongAllThree = lastThree.every((s) => (s.comprehension ?? 0) >= 80);

  if (strongAllThree) {
    const nextWpm = clampTargetWpm(input.currentTargetWpm + 10);
    return {
      comparableCount: comparable.length,
      pacedSeparateCount,
      historyStatus: 'sufficient',
      historyLabel: `${comparable.length} comparable baseline sessions (${pacedSeparateCount} paced separate)`,
      recommendationKind: 'modest-increase',
      headline: 'Understanding stayed steady across 3 sessions',
      reason: `Your comprehension remained at 80% or above over three comparable self-paced reads. You can try a gentle +10 WPM step (${nextWpm} WPM) or keep your current pace.`,
      latestWpm,
      latestComprehension,
      suggestedTargetWpm: nextWpm !== input.currentTargetWpm ? nextWpm : null,
    };
  }

  return {
    comparableCount: comparable.length,
    pacedSeparateCount,
    historyStatus: 'sufficient',
    historyLabel: `${comparable.length} comparable baseline sessions (${pacedSeparateCount} paced separate)`,
    recommendationKind: 'steady',
    headline: 'Keep your current pace steady',
    reason: 'Speed and comprehension are balanced. Continue reading at this target or revisit missed words in Vocabulary.',
    latestWpm,
    latestComprehension,
    suggestedTargetWpm: null,
  };
}

