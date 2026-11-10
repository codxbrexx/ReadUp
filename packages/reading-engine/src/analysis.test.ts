import {
  analyzeText,
  estimateCefr,
  estimateReadingMinutes,
  fleschKincaidGrade,
  fleschReadingEase,
} from './analysis';
import { levelSlugForCefr, READING_LEVELS } from './levels';

const EASY = 'Tom has a red ball. He likes to play. The sun is hot. Tom runs to the park.';
const HARD =
  'Contemporary epistemological frameworks increasingly acknowledge that institutional legitimacy ' +
  'depends substantially on procedural transparency, deliberative accountability, and the ' +
  'demonstrable responsiveness of governing organisations to heterogeneous constituencies.';

describe('readability formulas', () => {
  it('returns neutral values for empty input', () => {
    expect(fleschReadingEase(0, 0, 0)).toBe(100);
    expect(fleschKincaidGrade(0, 0, 0)).toBe(0);
  });

  it('clamps results to their ranges', () => {
    expect(fleschReadingEase(10, 1, 60)).toBe(0);
    expect(fleschKincaidGrade(100, 1, 400)).toBe(18);
  });
});

describe('estimateCefr', () => {
  it.each([
    [1, 0, 'A1'],
    [4, 0.05, 'A2'],
    [6, 0.1, 'B1'],
    [8, 0.15, 'B2'],
    [10, 0.2, 'C1'],
    [16, 0.35, 'C2'],
  ] as const)('grade %d with ratio %d → %s', (grade, ratio, expected) => {
    expect(estimateCefr(grade, ratio)).toBe(expected);
  });
});

describe('analyzeText', () => {
  it('rates simple text as easy', () => {
    const result = analyzeText(EASY);
    expect(result.wordCount).toBe(18);
    expect(result.sentenceCount).toBe(4);
    expect(result.fleschReadingEase).toBeGreaterThan(90);
    expect(result.cefr).toBe('A1');
    expect(result.suggestedLevel).toBe('starter');
  });

  it('rates dense academic text as advanced', () => {
    const result = analyzeText(HARD);
    expect(result.cefr).toBe('C2');
    expect(result.suggestedLevel).toBe('advanced');
    expect(result.complexWordRatio).toBeGreaterThan(0.4);
  });

  it('handles empty text', () => {
    expect(analyzeText('')).toMatchObject({ wordCount: 0, sentenceCount: 0, estimatedMinutes: 0, cefr: 'A1' });
  });

  it('estimates at least one minute for any non-empty text', () => {
    expect(estimateReadingMinutes(10)).toBe(1);
    expect(estimateReadingMinutes(600)).toBe(4);
  });
});

describe('levels', () => {
  it('maps every CEFR band to a level', () => {
    expect(levelSlugForCefr('A1')).toBe('starter');
    expect(levelSlugForCefr('A2')).toBe('basic');
    expect(levelSlugForCefr('B1')).toBe('intermediate');
    expect(levelSlugForCefr('B2')).toBe('intermediate');
    expect(levelSlugForCefr('C1')).toBe('advanced');
  });

  it('defines four ordered levels with rising benchmarks', () => {
    expect(READING_LEVELS.map((l) => l.order)).toEqual([1, 2, 3, 4]);
    const benchmarks = READING_LEVELS.map((l) => l.benchmarkWpm);
    expect([...benchmarks].sort((a, b) => a - b)).toEqual(benchmarks);
  });
});
