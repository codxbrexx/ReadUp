const WORD_PATTERN = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;
const SENTENCE_PATTERN = /[^.!?]+(?:[.!?]+|$)/g;

/** Lower-cases a raw token and strips surrounding punctuation. Keeps inner apostrophes and hyphens. */
export function normalizeWord(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
}

/** Words as counted for reading speed: letters/digits, including contractions and hyphenated compounds. */
export function tokenizeWords(text: string): string[] {
  return text.match(WORD_PATTERN) ?? [];
}

export function countWords(text: string): number {
  return tokenizeWords(text).length;
}

export function splitSentences(text: string): string[] {
  const matches = text.match(SENTENCE_PATTERN) ?? [];
  return matches.map((s) => s.trim()).filter((s) => tokenizeWords(s).length > 0);
}

/**
 * Heuristic English syllable counter. Accurate enough for readability formulas,
 * which are themselves statistical approximations.
 */
export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (w.length === 0) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

/**
 * Dictionary forms a token may come from, most specific first.
 * Used to match "running", "stopped" or "cities" to "run", "stop" and "city".
 */
export function lemmaCandidates(raw: string): string[] {
  const word = normalizeWord(raw).replace(/'s$/, '');
  if (word.length === 0) return [];
  const candidates = new Set<string>([word]);
  const add = (candidate: string) => {
    if (candidate.length >= 2) candidates.add(candidate);
  };
  const undouble = (stem: string) =>
    /([b-df-hj-np-tv-z])\1$/.test(stem) ? stem.slice(0, -1) : stem;

  if (word.endsWith('ies') && word.length > 4) add(`${word.slice(0, -3)}y`);
  if (word.endsWith('es') && word.length > 3) add(word.slice(0, -2));
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) add(word.slice(0, -1));
  if (word.endsWith('ied') && word.length > 4) add(`${word.slice(0, -3)}y`);
  if (word.endsWith('ed') && word.length > 3) {
    const stem = word.slice(0, -2);
    add(stem);
    add(`${stem}e`);
    add(undouble(stem));
  }
  if (word.endsWith('ing') && word.length > 5) {
    const stem = word.slice(0, -3);
    add(stem);
    add(`${stem}e`);
    add(undouble(stem));
  }
  if (word.endsWith('ly') && word.length > 5) add(word.slice(0, -2));
  return [...candidates];
}

export interface DisplayToken {
  /** Position in the whole passage, used by the pacer. */
  index: number;
  /** Token exactly as written, including punctuation. */
  text: string;
  /** Normalised form for dictionary look-ups ("" for pure punctuation). */
  normalized: string;
}

export interface SegmentedText {
  paragraphs: DisplayToken[][];
  tokens: DisplayToken[];
}

/** Splits text into paragraphs of whitespace-separated display tokens with a global index. */
export function segmentText(text: string): SegmentedText {
  const tokens: DisplayToken[] = [];
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0)
    .map((paragraph) =>
      paragraph.split(/\s+/).map((raw) => {
        const token: DisplayToken = { index: tokens.length, text: raw, normalized: normalizeWord(raw) };
        tokens.push(token);
        return token;
      }),
    );
  return { paragraphs, tokens };
}

/** Groups token indexes into chunks of `size` (clamped to between 1 and 3) for pacer and flash modes. */
export function chunkIndexes(tokenCount: number, size: number): Array<[start: number, end: number]> {
  const chunkSize = Math.min(3, Math.max(1, Math.floor(size)));
  const chunks: Array<[number, number]> = [];
  for (let start = 0; start < tokenCount; start += chunkSize) {
    chunks.push([start, Math.min(tokenCount, start + chunkSize) - 1]);
  }
  return chunks;
}

/** Milliseconds a chunk should stay on screen at the given words-per-minute. */
export function chunkDurationMs(chunkSize: number, wpm: number): number {
  if (wpm <= 0) return Number.POSITIVE_INFINITY;
  return Math.round((60_000 / wpm) * Math.max(1, chunkSize));
}
