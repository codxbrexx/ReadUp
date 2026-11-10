export const MIN_BOX = 1;
export const MAX_BOX = 5;
/** Days until the next review, for boxes 1 to 5. */
export const REVIEW_INTERVAL_DAYS: readonly number[] = [1, 2, 4, 8, 16];

export interface ReviewSchedule {
  box: number;
  nextReviewAt: Date;
}

/** Leitner system: a correct answer promotes the word one box, a miss sends it back to box 1. */
export function scheduleReview(currentBox: number, correct: boolean, now: Date = new Date()): ReviewSchedule {
  const safeBox = Math.min(MAX_BOX, Math.max(MIN_BOX, Math.floor(currentBox)));
  const box = correct ? Math.min(MAX_BOX, safeBox + 1) : MIN_BOX;
  const days = REVIEW_INTERVAL_DAYS[box - 1] ?? 1;
  return { box, nextReviewAt: new Date(now.getTime() + days * 86_400_000) };
}

export function isMastered(box: number): boolean {
  return box >= MAX_BOX;
}
