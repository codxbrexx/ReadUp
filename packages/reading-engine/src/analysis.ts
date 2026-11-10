import { type CefrLevel, type LevelSlug, levelSlugForCefr } from './levels';
import { countSyllables, splitSentences, tokenizeWords } from './text';

/** Average adult reading speed used for "≈ n min" estimates on library cards. */
export const ESTIMATE_WPM = 150;

export interface TextAnalysis {
  wordCount: number;
  sentenceCount: number;
  syllableCount: number;
  averageSentenceLength: number;
  averageSyllablesPerWord: number;
  /** 0 to 100, higher is easier. */
  fleschReadingEase: number;
  /** US school grade, 0 to 18. */
  fleschKincaidGrade: number;
  /** Share of words with three or more syllables, 0 to 1. */
  complexWordRatio: number;
  cefr: CefrLevel;
  suggestedLevel: LevelSlug;
  estimatedMinutes: number;
}

const round1 = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function fleschReadingEase(words: number, sentences: number, syllables: number): number {
  if (words === 0 || sentences === 0) return 100;
  return round1(clamp(206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words), 0, 100));
}

export function fleschKincaidGrade(words: number, sentences: number, syllables: number): number {
  if (words === 0 || sentences === 0) return 0;
  return round1(clamp(0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59, 0, 18));
}

/**
 * Hybrid CEFR estimate. Sentence and syllable structure (Flesch-Kincaid grade) carries 60 % of
 * the weight and lexical load (share of polysyllabic words) carries 40 %, so neither long
 * sentences of simple words nor short sentences of rare words decide the level alone.
 *
 * Band boundaries were calibrated against the hand-levelled seed library, where the scores
 * cluster as A1 at 3 or less, A2 near 5, B1-B2 from 8 to 10 and C1-C2 from 11.8 up.
 */
export function estimateCefr(grade: number, complexWordRatio: number): CefrLevel {
  const lexicalGrade = clamp(complexWordRatio * 60, 0, 18);
  const score = 0.6 * grade + 0.4 * lexicalGrade;
  if (score < 3.5) return 'A1';
  if (score < 5.5) return 'A2';
  if (score < 8) return 'B1';
  if (score < 10.5) return 'B2';
  if (score < 13) return 'C1';
  return 'C2';
}

export function estimateReadingMinutes(wordCount: number, wpm: number = ESTIMATE_WPM): number {
  if (wordCount <= 0) return 0;
  return Math.max(1, Math.round(wordCount / wpm));
}

export function analyzeText(text: string): TextAnalysis {
  const words = tokenizeWords(text);
  const wordCount = words.length;
  const sentenceCount = wordCount === 0 ? 0 : Math.max(1, splitSentences(text).length);
  const syllablesPerWord = words.map(countSyllables);
  const syllableCount = syllablesPerWord.reduce((sum, n) => sum + n, 0);
  const complexWords = syllablesPerWord.filter((n) => n >= 3).length;
  const complexWordRatio = wordCount === 0 ? 0 : complexWords / wordCount;
  const grade = fleschKincaidGrade(wordCount, sentenceCount, syllableCount);
  const cefr = estimateCefr(grade, complexWordRatio);

  return {
    wordCount,
    sentenceCount,
    syllableCount,
    averageSentenceLength: sentenceCount === 0 ? 0 : round1(wordCount / sentenceCount),
    averageSyllablesPerWord: wordCount === 0 ? 0 : Math.round((syllableCount / wordCount) * 100) / 100,
    fleschReadingEase: fleschReadingEase(wordCount, sentenceCount, syllableCount),
    fleschKincaidGrade: grade,
    complexWordRatio: Math.round(complexWordRatio * 1000) / 1000,
    cefr,
    suggestedLevel: levelSlugForCefr(cefr),
    estimatedMinutes: estimateReadingMinutes(wordCount),
  };
}
