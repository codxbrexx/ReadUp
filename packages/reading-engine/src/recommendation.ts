export const MIN_TARGET_WPM = 60;
export const DEFAULT_TARGET_WPM = 150;
export const MAX_TARGET_WPM = 1_000;
export const COMPREHENSION_FLOOR = 60;
export const COMPREHENSION_GOAL = 80;
export const LEVEL_UP_WINDOW = 3;

export type RecommendationType = 'SLOW_DOWN' | 'LEVEL_UP' | 'SPEED_UP' | 'KEEP_GOING';

export interface SessionSample {
  wpm: number;
  comprehension: number;
}

export interface RecommendationInput {
  /** Completed sessions at the current level, most recent first. Must include the latest session. */
  recentAtLevel: SessionSample[];
  currentTargetWpm: number;
  benchmarkWpm: number;
  hasHigherLevel: boolean;
}

export interface Recommendation {
  type: RecommendationType;
  message: string;
  targetWpm: number;
  levelUp: boolean;
}

export function clampTargetWpm(wpm: number): number {
  const rounded = Math.round(wpm / 10) * 10;
  return Math.min(MAX_TARGET_WPM, Math.max(MIN_TARGET_WPM, rounded));
}

const average = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

/**
 * Deterministic next-step advice. Comprehension always wins over speed: a reader who did
 * not understand the text is never told to go faster. Pace changes start from what the
 * reader just did, so a fast measured read raises the target and a struggling one lowers it,
 * and a speed-up never lowers the target (nor a slow-down raise it).
 */
export function recommendNextStep(input: RecommendationInput): Recommendation {
  const { recentAtLevel, currentTargetWpm, benchmarkWpm, hasHigherLevel } = input;
  const target = clampTargetWpm(currentTargetWpm);
  const latest = recentAtLevel[0];

  if (!latest) {
    return { type: 'KEEP_GOING', message: 'Complete a session to get personalised advice.', targetWpm: target, levelUp: false };
  }

  if (latest.comprehension < COMPREHENSION_FLOOR) {
    const slower = clampTargetWpm(Math.min(target, latest.wpm) * 0.9);
    return {
      type: 'SLOW_DOWN',
      message: `Comprehension was ${latest.comprehension}%. Slow your pace to ${slower} WPM and focus on meaning.`,
      targetWpm: slower,
      levelUp: false,
    };
  }

  const window = recentAtLevel.slice(0, LEVEL_UP_WINDOW);
  if (hasHigherLevel && window.length === LEVEL_UP_WINDOW) {
    const avgComprehension = average(window.map((s) => s.comprehension));
    const avgWpm = average(window.map((s) => s.wpm));
    if (avgComprehension >= COMPREHENSION_GOAL && avgWpm >= benchmarkWpm) {
      return {
        type: 'LEVEL_UP',
        message: `You averaged ${Math.round(avgWpm)} WPM with ${Math.round(avgComprehension)}% comprehension. You are ready for the next level.`,
        targetWpm: target,
        levelUp: true,
      };
    }
  }

  if (latest.comprehension >= COMPREHENSION_GOAL) {
    const faster = clampTargetWpm(Math.max(target, latest.wpm) * 1.1);
    if (faster > target) {
      return {
        type: 'SPEED_UP',
        message: `Strong understanding at ${latest.comprehension}%. Push your training pace to ${faster} WPM.`,
        targetWpm: faster,
        levelUp: false,
      };
    }
  }

  return {
    type: 'KEEP_GOING',
    message: 'Solid session. Keep practising at this pace to build consistency.',
    targetWpm: target,
    levelUp: false,
  };
}
