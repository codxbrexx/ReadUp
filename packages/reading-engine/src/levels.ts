export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type LevelSlug = 'starter' | 'basic' | 'intermediate' | 'advanced';

export interface LevelDefinition {
  slug: LevelSlug;
  name: string;
  order: number;
  cefr: string;
  description: string;
  /** Reading speed a learner should reach at this level before moving up. */
  benchmarkWpm: number;
}

export const READING_LEVELS: readonly LevelDefinition[] = [
  {
    slug: 'starter',
    name: 'Starter',
    order: 1,
    cefr: 'A1',
    description: 'Very short sentences, everyday words and simple stories.',
    benchmarkWpm: 100,
  },
  {
    slug: 'basic',
    name: 'Basic',
    order: 2,
    cefr: 'A2',
    description: 'Short paragraphs about daily life with familiar vocabulary.',
    benchmarkWpm: 140,
  },
  {
    slug: 'intermediate',
    name: 'Intermediate',
    order: 3,
    cefr: 'B1–B2',
    description: 'Medium-length articles with mixed sentence structures.',
    benchmarkWpm: 180,
  },
  {
    slug: 'advanced',
    name: 'Advanced',
    order: 4,
    cefr: 'C1–C2',
    description: 'Long, idea-dense essays with rich vocabulary.',
    benchmarkWpm: 220,
  },
];

export function levelSlugForCefr(cefr: CefrLevel): LevelSlug {
  switch (cefr) {
    case 'A1':
      return 'starter';
    case 'A2':
      return 'basic';
    case 'B1':
    case 'B2':
      return 'intermediate';
    default:
      return 'advanced';
  }
}
