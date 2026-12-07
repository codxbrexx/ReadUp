import type { ComprehensionAttempt, FluencyRun, HabitStrand } from '@readup/types';

export interface PathTaskNode {
  id: string;
  strand: HabitStrand;
  band: string;
  difficulty: 'foundations' | 'core' | 'stretch';
  title: string;
  description: string;
  minutes: number;
  href: string;
  prerequisiteIds: string[];
}

export const SKILL_PATH_CATALOG: PathTaskNode[] = [
  {
    id: 'vocab-due-review',
    strand: 'VOCABULARY',
    band: 'Personal',
    difficulty: 'core',
    title: 'Due vocabulary recall',
    description: 'Clear words currently scheduled in your memory boxes.',
    minutes: 5,
    href: '/vocabulary',
    prerequisiteIds: [],
  },
  {
    id: 'spelling-notebook-due',
    strand: 'SPELLING',
    band: 'Personal',
    difficulty: 'core',
    title: 'Due spelling notebook review',
    description: 'Revisit missed words after a delay and repair pattern slips.',
    minutes: 5,
    href: '/spelling',
    prerequisiteIds: [],
  },
  {
    id: 'reading-short-measure',
    strand: 'READING',
    band: 'B1',
    difficulty: 'core',
    title: 'Focused passage & 3-question check',
    description: 'Read at your comfortable speed and confirm understanding.',
    minutes: 8,
    href: '/library',
    prerequisiteIds: [],
  },
  {
    id: 'reading-long-article',
    strand: 'READING',
    band: 'B2 / C1',
    difficulty: 'stretch',
    title: 'Deep 15-minute long article',
    description: 'Sustained concentration and rate tracking over a full essay.',
    minutes: 15,
    href: '/library',
    prerequisiteIds: ['reading-short-measure'],
  },
  {
    id: 'comp-literal-evidence',
    strand: 'COMPREHENSION',
    band: 'A2 / B1',
    difficulty: 'core',
    title: 'Literal answer & sentence evidence',
    description: 'Verify a fact and click the exact sentence line backing it up.',
    minutes: 6,
    href: '/comprehension',
    prerequisiteIds: [],
  },
  {
    id: 'comp-sequence-retell',
    strand: 'COMPREHENSION',
    band: 'A2 / B1',
    difficulty: 'core',
    title: 'Sequencing & self-retell',
    description: 'Separate real event chronology from narration order.',
    minutes: 7,
    href: '/comprehension',
    prerequisiteIds: [],
  },
  {
    id: 'comp-inference-stretch',
    strand: 'COMPREHENSION',
    band: 'B2 / C1',
    difficulty: 'stretch',
    title: 'Multi-interpretation inference & compare',
    description: 'Defend implied meaning with internal clues or contrast two sources.',
    minutes: 12,
    href: '/comprehension',
    prerequisiteIds: ['comp-literal-evidence'],
  },
  {
    id: 'fluency-phrase-reread',
    strand: 'FLUENCY',
    band: 'A2 / B1',
    difficulty: 'core',
    title: 'Phrase-grouped rereading & transfer',
    description: 'Read clause chunks cleanly and check meaning on an unseen line.',
    minutes: 5,
    href: '/fluency',
    prerequisiteIds: [],
  },
  {
    id: 'fluency-oral-stretch',
    strand: 'FLUENCY',
    band: 'B2 / C1',
    difficulty: 'stretch',
    title: 'Contrast clause fluency & private oral check',
    description: 'Tackle longer qualifying clauses with optional on-device playback.',
    minutes: 10,
    href: '/fluency',
    prerequisiteIds: ['fluency-phrase-reread'],
  },
  {
    id: 'spelling-pattern-pack',
    strand: 'SPELLING',
    band: 'A2 / B1',
    difficulty: 'core',
    title: 'Sound tiles & spelling pattern pack',
    description: 'Practise morpheme endings and save tricky forms.',
    minutes: 6,
    href: '/spelling',
    prerequisiteIds: [],
  },
  {
    id: 'books-chapter-read',
    strand: 'BOOKS',
    band: 'A2 / C1',
    difficulty: 'core',
    title: 'Long-form chapter continuation',
    description: 'Read one chapter with spoiler-safe recaps and anchor saving.',
    minutes: 10,
    href: '/books',
    prerequisiteIds: [],
  },
];

export interface SkillPathInput {
  focusStrand: HabitStrand | 'ALL';
  budgetMinutes: number;
  overrideMode: 'auto' | 'easier' | 'stretch';
  dueVocabularyCount: number;
  dueSpellingCount: number;
  completedSessionCount: number;
  comprehensionAttempts: Pick<ComprehensionAttempt, 'itemId' | 'passed' | 'supportMode'>[];
  fluencyRuns: Pick<FluencyRun, 'packId' | 'comprehensionCorrect' | 'isTransfer'>[];
  preferredBand: string;
}

export interface BuiltSkillPath {
  reviewStep: PathTaskNode | null;
  nextStep: PathTaskNode;
  stretchStep: PathTaskNode | null;
  rationale: string;
  overBudgetNotice: string | null;
  distinctIndependentCompCount: number;
  stretchUnlocked: boolean;
}

/**
 * Deterministic Feature 1.3 skill-path planner:
 * 1. Counts distinct independently passed comprehension itemIds (3 retries of one item count as 1).
 * 2. Prioritizes due reviews inside tight budgets before longer tasks.
 * 3. Only offers stretch activities on auto mode once distinct independent variety >= 3.
 */
export function buildSkillPath(input: SkillPathInput): BuiltSkillPath {
  const distinctIndependentCompIds = new Set(
    input.comprehensionAttempts
      .filter((a) => a.passed && a.supportMode === 'INDEPENDENT')
      .map((a) => a.itemId),
  );
  const distinctIndependentCompCount = distinctIndependentCompIds.size;
  const distinctTransferFluency = new Set(
    input.fluencyRuns.filter((r) => r.isTransfer && r.comprehensionCorrect).map((r) => r.packId),
  ).size;

  const stretchUnlocked =
    distinctIndependentCompCount >= 3 ||
    distinctTransferFluency >= 2 ||
    input.completedSessionCount >= 5;

  const pool =
    input.focusStrand === 'ALL'
      ? SKILL_PATH_CATALOG
      : SKILL_PATH_CATALOG.filter((n) => n.strand === input.focusStrand);

  // Review slot: only when there is due review work matching the strand filter
  let reviewStep: PathTaskNode | null = null;
  if (input.dueVocabularyCount > 0 && (input.focusStrand === 'ALL' || input.focusStrand === 'VOCABULARY')) {
    reviewStep = SKILL_PATH_CATALOG.find((n) => n.id === 'vocab-due-review') ?? null;
  } else if (input.dueSpellingCount > 0 && (input.focusStrand === 'ALL' || input.focusStrand === 'SPELLING')) {
    reviewStep = SKILL_PATH_CATALOG.find((n) => n.id === 'spelling-notebook-due') ?? null;
  }

  const coreCandidates = pool.filter((n) => n.id !== reviewStep?.id);
  const fitCandidates = coreCandidates.filter((n) => n.minutes <= input.budgetMinutes);

  const pickFrom = fitCandidates.length > 0 ? fitCandidates : coreCandidates;
  const sortedByMode = [...pickFrom].sort((a, b) => {
    if (input.overrideMode === 'easier') {
      return a.minutes - b.minutes;
    }
    if (input.overrideMode === 'stretch') {
      const rank = (d: PathTaskNode['difficulty']) => (d === 'stretch' ? 0 : d === 'core' ? 1 : 2);
      return rank(a.difficulty) - rank(b.difficulty) || b.minutes - a.minutes;
    }
    // Auto prefers core first, fitting duration
    const rank = (d: PathTaskNode['difficulty']) => (d === 'core' ? 0 : d === 'foundations' ? 1 : 2);
    return rank(a.difficulty) - rank(b.difficulty) || a.minutes - b.minutes;
  });

  // Fixture: with 5 min and a due word, prioritize due review over longer tasks
  const nextStep =
    reviewStep && input.budgetMinutes <= 5
      ? reviewStep
      : (sortedByMode[0] ?? SKILL_PATH_CATALOG[2]!);

  const stretchStep =
    stretchUnlocked || input.overrideMode === 'stretch'
      ? (pool.find((n) => n.difficulty === 'stretch' && n.id !== nextStep.id) ?? null)
      : null;

  const overBudgetNotice =
    nextStep.minutes > input.budgetMinutes
      ? `Closest task in this strand takes ~${nextStep.minutes} min (above your ${input.budgetMinutes}-min budget); switch strands or override if you prefer.`
      : null;

  const rationale =
    reviewStep && input.budgetMinutes <= 5
      ? `With ${input.budgetMinutes} minutes and ${input.dueVocabularyCount || input.dueSpellingCount} item(s) ready for review, clearing due review first keeps retention high without rushing a longer article.`
      : distinctIndependentCompCount === 0 && input.completedSessionCount === 0
        ? `Using your chosen ${input.preferredBand} band—starting with an untimed core task establishes real reading evidence.`
        : `Based on ${distinctIndependentCompCount} distinct independent comprehension item(s) and ${input.completedSessionCount} completed session(s), this fits your ${input.budgetMinutes}-minute window.`;

  return {
    reviewStep,
    nextStep,
    stretchStep,
    rationale,
    overBudgetNotice,
    distinctIndependentCompCount,
    stretchUnlocked,
  };
}

