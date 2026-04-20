import { calculateFleschKincaidEase } from './fleschKincaid';

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/**
 * Maps a Flesch-Kincaid Reading Ease score to an approximate CEFR level.
 */
export function mapToCEFR(text: string): CEFRLevel {
  const score = calculateFleschKincaidEase(text);

  if (score >= 90) return 'A1';
  if (score >= 80) return 'A2';
  if (score >= 60) return 'B1';
  if (score >= 50) return 'B2';
  if (score >= 30) return 'C1';
  return 'C2';
}

/**
 * Normalizes an arbitrary text to find out what Database Reading Level Tier it matches.
 */
export function determineLevelTier(text: string): 'Starter' | 'Basic' | 'Intermediate' | 'Advanced' {
  const cefr = mapToCEFR(text);
  if (cefr === 'A1') return 'Starter';
  if (cefr === 'A2') return 'Basic';
  if (cefr === 'B1' || cefr === 'B2') return 'Intermediate';
  return 'Advanced'; // C1, C2
}
