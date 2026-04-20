import type { DifficultyAnalysis, ReadabilityMetrics } from '@readup/types';

// CEFR Level mapping for vocabulary
const CEFR_VOCABULARY_RANGES = {
  A1: { min: 0, max: 1500 },
  A2: { min: 1500, max: 3000 },
  B1: { min: 3000, max: 6000 },
  B2: { min: 6000, max: 10000 },
  C1: { min: 10000, max: 15000 },
  C2: { min: 15000, max: Infinity },
};

// Common word frequency list (simplified)
const COMMON_WORDS = new Set([
  'the',
  'be',
  'to',
  'of',
  'and',
  'a',
  'in',
  'that',
  'have',
  'i',
  'it',
  'for',
  'not',
  'on',
  'with',
  'he',
  'as',
  'you',
  'do',
  'at',
  'this',
  'but',
  'his',
  'by',
  'from',
  'they',
  'we',
  'say',
  'her',
  'she',
  'or',
  'an',
  'will',
  'my',
  'one',
  'all',
  'would',
  'there',
  'their',
  'what',
]);

// Tokenize text into sentences and words
export const tokenize = (
  text: string
): { sentences: string[]; words: string[] } => {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const words = text
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.replace(/[^\w]/g, ''))
    .filter((w) => w.length > 0);
  return { sentences, words };
};

// Calculate average word length
export const calculateAverageWordLength = (words: string[]): number => {
  if (words.length === 0) return 0;
  const totalLength = words.reduce((sum, word) => sum + word.length, 0);
  return totalLength / words.length;
};

// Calculate average sentence length (in words)
export const calculateAverageSentenceLength = (
  sentences: string[],
  words: string[]
): number => {
  if (sentences.length === 0) return 0;
  return words.length / sentences.length;
};

// Flesch-Kincaid Grade Level
export const calculateFleschKincaidGrade = (
  words: string[],
  sentences: string[]
): number => {
  if (words.length === 0 || sentences.length === 0) return 0;

  // Count syllables (simplified)
  const syllableCount = words.reduce(
    (sum, word) => sum + countSyllables(word),
    0
  );

  const grade =
    0.39 * (words.length / sentences.length) +
    11.8 * (syllableCount / words.length) -
    15.59;

  return Math.max(0, Math.round(grade * 10) / 10);
};

// Flesch Reading Ease
export const calculateFleschReadingEase = (
  words: string[],
  sentences: string[]
): number => {
  if (words.length === 0 || sentences.length === 0) return 0;

  const syllableCount = words.reduce(
    (sum, word) => sum + countSyllables(word),
    0
  );

  const ease =
    206.835 -
    1.015 * (words.length / sentences.length) -
    84.6 * (syllableCount / words.length);

  return Math.max(0, Math.min(100, Math.round(ease * 10) / 10));
};

// Gunning Fog Index
export const calculateGunningFogIndex = (
  words: string[],
  sentences: string[]
): number => {
  if (words.length === 0 || sentences.length === 0) return 0;

  // Count complex words (words with 3+ syllables)
  const complexWords = words.filter((word) => countSyllables(word) >= 3).length;

  const index =
    0.4 *
    ((words.length / sentences.length) +
      100 * (complexWords / words.length));

  return Math.max(0, Math.round(index * 10) / 10);
};

// Simple syllable counter (approximation)
const countSyllables = (word: string): number => {
  word = word.toLowerCase();
  if (word.length <= 3) return 1;

  let count = 0;
  let previousWasVowel = false;

  for (let i = 0; i < word.length; i++) {
    const isVowel = 'aeiouy'.includes(word[i]);
    if (isVowel && !previousWasVowel) count++;
    previousWasVowel = isVowel;
  }

  // Adjust for silent e
  if (word.endsWith('e')) count--;
  if (word.endsWith('le') && word.length > 2 && !word.match(/le$/)) count++;

  return Math.max(1, count);
};

// Calculate word difficulty score (0-10)
const calculateWordDifficultyScore = (words: string[]): number => {
  if (words.length === 0) return 0;

  const rareWords = words.filter(
    (word) => !COMMON_WORDS.has(word.toLowerCase())
  ).length;

  const avgWordLength = calculateAverageWordLength(words);

  const rareWordRatio = (rareWords / words.length) * 100;

  return rareWordRatio * 0.4 + Math.min(10, avgWordLength) * 0.6;
};

// Map readability score to CEFR level
const mapReadabilityToCEFR = (
  fleschKincaid: number,
  wordDifficulty: number
): string => {
  const avgScore = (fleschKincaid + wordDifficulty) / 2;

  if (avgScore < 3) return 'A1';
  if (avgScore < 6) return 'A2';
  if (avgScore < 9) return 'B1';
  if (avgScore < 12) return 'B2';
  if (avgScore < 14) return 'C1';
  return 'C2';
};

// Analyze overall difficulty (0-100)
export const analyzeDifficulty = (text: string): DifficultyAnalysis => {
  const { sentences, words } = tokenize(text);

  const fleschKincaid = calculateFleschKincaidGrade(words, sentences);
  const fleschReadingEase = calculateFleschReadingEase(words, sentences);
  const gunningFog = calculateGunningFogIndex(words, sentences);

  const wordDifficulty = calculateWordDifficultyScore(words);
  const sentenceComplexity =
    calculateAverageSentenceLength(sentences, words) * 1.5;

  const cefrLevel = mapReadabilityToCEFR(fleschKincaid, wordDifficulty);

  // Normalize to 0-100 scale
  const readabilityScore = Math.min(100, fleschKincaid * 8);
  const overallDifficulty =
    (wordDifficulty * 0.4 +
      sentenceComplexity * 0.3 +
      Math.min(10, fleschKincaid) * 0.3) *
    10;

  return {
    cefrLevel,
    wordDifficulty: Math.min(100, wordDifficulty * 10),
    sentenceComplexity: Math.min(100, sentenceComplexity * 10),
    readabilityScore,
    overallDifficulty: Math.min(100, overallDifficulty),
  };
};

// Get readability metrics
export const getReadabilityMetrics = (text: string): ReadabilityMetrics => {
  const { sentences, words } = tokenize(text);

  return {
    flesch_kincaid_grade: calculateFleschKincaidGrade(words, sentences),
    flesch_reading_ease: calculateFleschReadingEase(words, sentences),
    gunning_fog_index: calculateGunningFogIndex(words, sentences),
  };
};

// Calculate estimated reading time in seconds
export const estimateReadingTime = (textLength: number): number => {
  const avgWPM = 200; // Average reading speed
  const wordCount = textLength / 4.7; // Average word length in English
  return Math.ceil((wordCount / avgWPM) * 60);
};
