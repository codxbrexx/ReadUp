import { countWords, countSentences, countTotalSyllables } from './textUtils';

/**
 * Calculates the Flesch-Kincaid Reading Ease score.
 * Higher scores indicate material that is easier to read.
 */
export function calculateFleschKincaidEase(text: string): number {
  const words = countWords(text);
  const sentences = countSentences(text);
  const syllables = countTotalSyllables(text);

  if (words === 0 || sentences === 0) return 100; // Empty or very simple text default

  // Formula: 206.835 - 1.015(total words / total sentences) - 84.6(total syllables / total words)
  const score =
    206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words);
    
  return Math.max(0, Math.min(100, score)); // Clamp between 0 and 100
}

/**
 * Calculates the Flesch-Kincaid Grade Level.
 */
export function calculateGradeLevel(text: string): number {
  const words = countWords(text);
  const sentences = countSentences(text);
  const syllables = countTotalSyllables(text);

  if (words === 0 || sentences === 0) return 0;

  // Formula: 0.39(total words / total sentences) + 11.8(total syllables / total words) - 15.59
  const score =
    0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59;
    
  return Math.max(0, score); // Clamp minimum at 0
}
