import type { AdminPassage } from '@readup/types';
import { analyzeText } from '@readup/reading-engine';
import {
  EMPTY_PASSAGE,
  emptyQuestion,
  type PassageFormValues,
  passageFormSchema,
  type QuestionFormValues,
  toFormValues,
  toPassageInput,
} from './passage-form';

const CONTENT = 'The market opens early on Saturday. Farmers bring bread, cheese and fresh fruit to sell in the square.';

const question = (overrides: Partial<QuestionFormValues> = {}): QuestionFormValues => ({
  prompt: 'What do farmers bring?',
  options: ['Bread', 'Cars', '', ''],
  correctIndex: 0,
  explanation: 'Bread, cheese and fruit.',
  ...overrides,
});

const valid = (overrides: Partial<PassageFormValues> = {}): PassageFormValues => ({
  title: 'Market day',
  summary: 'A short visit to a weekend market.',
  topic: 'Community',
  content: CONTENT,
  levelSlug: '',
  published: true,
  questions: [question(), question(), question()],
  ...overrides,
});

const issues = (values: PassageFormValues) => {
  const result = passageFormSchema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
};

describe('passageFormSchema', () => {
  it('accepts a complete published passage', () => {
    expect(issues(valid())).toEqual([]);
  });

  it('requires three questions to publish, but not for a draft', () => {
    const twoQuestions = { questions: [question(), question()] };
    expect(issues(valid(twoQuestions))).toEqual([expect.stringContaining('questions: Publishing needs at least 3')]);
    expect(issues(valid({ ...twoQuestions, published: false }))).toEqual([]);
  });

  it('rejects options with gaps, too few options or duplicates', () => {
    expect(issues(valid({ questions: [question({ options: ['A', '', 'C', ''] }), question(), question()] }))).toEqual([
      'questions.0.options: Fill options in order without gaps.',
    ]);
    expect(issues(valid({ questions: [question({ options: ['Only', '', '', ''] }), question(), question()] }))).toContain(
      'questions.0.options: Add at least two options.',
    );
    expect(issues(valid({ questions: [question({ options: ['Same', 'same', '', ''] }), question(), question()] }))).toEqual([
      'questions.0.options: Options must be different from each other.',
    ]);
  });

  it('requires the correct answer to be a filled option', () => {
    expect(issues(valid({ questions: [question({ correctIndex: 2 }), question(), question()] }))).toEqual([
      'questions.0.correctIndex: Mark one of the filled-in options as correct.',
    ]);
  });

  it('starts new passages as a draft with three empty questions', () => {
    expect(EMPTY_PASSAGE.published).toBe(false);
    expect(EMPTY_PASSAGE.questions).toHaveLength(3);
    expect(emptyQuestion().options).toEqual(['', '', '', '']);
  });
});

describe('form mapping', () => {
  it('drops empty option slots and maps Auto level to undefined', () => {
    const input = toPassageInput(valid({ questions: [question({ id: 'q1' }), question(), question()] }));
    expect(input.levelSlug).toBeUndefined();
    expect(input.questions[0]).toEqual({
      id: 'q1',
      prompt: 'What do farmers bring?',
      options: ['Bread', 'Cars'],
      correctIndex: 0,
      explanation: 'Bread, cheese and fruit.',
    });
    expect(input.questions[1]).not.toHaveProperty('id');
  });

  it('round-trips a saved passage through the form', () => {
    const saved: AdminPassage = {
      id: 'market-day',
      slug: 'market-day',
      title: 'Market day',
      summary: 'A short visit to a weekend market.',
      topic: 'Community',
      levelSlug: 'basic',
      cefr: 'A2',
      wordCount: 18,
      estimatedMinutes: 1,
      questionCount: 1,
      content: CONTENT,
      published: false,
      questions: [{ id: 'q1', prompt: 'True or false?', options: ['True', 'False'], correctIndex: 1, explanation: '' }],
      analysis: analyzeText(CONTENT),
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    const form = toFormValues(saved);
    expect(form.questions[0]?.options).toEqual(['True', 'False', '', '']);
    expect(toPassageInput(form)).toMatchObject({ levelSlug: 'basic', questions: [{ id: 'q1', options: ['True', 'False'] }] });
  });
});
