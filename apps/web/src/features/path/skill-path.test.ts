import { buildSkillPath } from './skill-path';

describe('Feature 1.3 Skill Path & Prerequisite Planner', () => {
  it('offers due 5-minute review before a 15-minute article when budget is tight', () => {
    const plan = buildSkillPath({
      focusStrand: 'ALL',
      budgetMinutes: 5,
      overrideMode: 'auto',
      dueVocabularyCount: 2,
      dueSpellingCount: 0,
      completedSessionCount: 1,
      comprehensionAttempts: [],
      fluencyRuns: [],
      preferredBand: 'B1',
    });
    expect(plan.reviewStep?.id).toBe('vocab-due-review');
    expect(plan.nextStep.id).toBe('vocab-due-review');
    expect(plan.overBudgetNotice).toBeNull();
  });

  it('counts three retries of the same comprehension item as one distinct item (stretch stays locked)', () => {
    const plan = buildSkillPath({
      focusStrand: 'COMPREHENSION',
      budgetMinutes: 15,
      overrideMode: 'auto',
      dueVocabularyCount: 0,
      dueSpellingCount: 0,
      completedSessionCount: 1,
      comprehensionAttempts: [
        { itemId: 'lit-letter-desk', passed: true, supportMode: 'INDEPENDENT' },
        { itemId: 'lit-letter-desk', passed: true, supportMode: 'INDEPENDENT' },
        { itemId: 'lit-letter-desk', passed: true, supportMode: 'INDEPENDENT' },
      ],
      fluencyRuns: [],
      preferredBand: 'B1',
    });
    expect(plan.distinctIndependentCompCount).toBe(1);
    expect(plan.stretchUnlocked).toBe(false);
    expect(plan.stretchStep).toBeNull();
  });

  it('unlocks stretch once three distinct comprehension items pass independently', () => {
    const plan = buildSkillPath({
      focusStrand: 'COMPREHENSION',
      budgetMinutes: 15,
      overrideMode: 'auto',
      dueVocabularyCount: 0,
      dueSpellingCount: 0,
      completedSessionCount: 1,
      comprehensionAttempts: [
        { itemId: 'lit-letter-desk', passed: true, supportMode: 'INDEPENDENT' },
        { itemId: 'seq-tea-toast', passed: true, supportMode: 'INDEPENDENT' },
        { itemId: 'inf-clock-blanket', passed: true, supportMode: 'INDEPENDENT' },
      ],
      fluencyRuns: [],
      preferredBand: 'B1',
    });
    expect(plan.distinctIndependentCompCount).toBe(3);
    expect(plan.stretchUnlocked).toBe(true);
    expect(plan.stretchStep?.id).toBe('comp-inference-stretch');
  });

  it('reports closest duration notice when all tasks in selected strand exceed tight budget', () => {
    const plan = buildSkillPath({
      focusStrand: 'BOOKS',
      budgetMinutes: 5,
      overrideMode: 'auto',
      dueVocabularyCount: 0,
      dueSpellingCount: 0,
      completedSessionCount: 0,
      comprehensionAttempts: [],
      fluencyRuns: [],
      preferredBand: 'A2',
    });
    expect(plan.nextStep.id).toBe('books-chapter-read');
    expect(plan.overBudgetNotice).toContain('~10 min');
  });
});

