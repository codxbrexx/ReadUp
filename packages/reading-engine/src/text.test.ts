import {
  chunkDurationMs,
  chunkIndexes,
  countSyllables,
  countWords,
  lemmaCandidates,
  normalizeWord,
  segmentText,
  splitSentences,
  tokenizeWords,
} from './text';

describe('normalizeWord', () => {
  it('lower-cases and strips surrounding punctuation', () => {
    expect(normalizeWord('"Hello,')).toBe('hello');
    expect(normalizeWord('(world).')).toBe('world');
  });

  it('keeps inner apostrophes and hyphens and unifies curly quotes', () => {
    expect(normalizeWord('Don’t')).toBe("don't");
    expect(normalizeWord('well-known!')).toBe('well-known');
  });

  it('returns an empty string for pure punctuation', () => {
    expect(normalizeWord('\u2014')).toBe('');
  });
});

describe('tokenizeWords / countWords', () => {
  it('counts contractions and hyphenated words as one word', () => {
    expect(tokenizeWords("It's a well-known fact.")).toEqual(["It's", 'a', 'well-known', 'fact']);
  });

  it('ignores standalone punctuation', () => {
    expect(countWords('Wait \u2014 what?')).toBe(2);
  });

  it('handles empty text', () => {
    expect(countWords('   ')).toBe(0);
  });
});

describe('splitSentences', () => {
  it('splits on terminal punctuation', () => {
    expect(splitSentences('One. Two! Three?')).toEqual(['One.', 'Two!', 'Three?']);
  });

  it('keeps a trailing sentence without punctuation', () => {
    expect(splitSentences('First one. Second one')).toEqual(['First one.', 'Second one']);
  });
});

describe('countSyllables', () => {
  it.each([
    ['cat', 1],
    ['water', 2],
    ['reading', 2],
    ['table', 2],
    ['jumped', 1],
    ['computer', 3],
    ['university', 5],
  ])('%s has %i syllable(s)', (word, expected) => {
    expect(countSyllables(word)).toBe(expected);
  });

  it('returns 0 for non-words', () => {
    expect(countSyllables('123')).toBe(0);
  });
});

describe('lemmaCandidates', () => {
  it.each([
    ['Cities', 'city'],
    ['boxes', 'box'],
    ['habits', 'habit'],
    ['studied', 'study'],
    ['used', 'use'],
    ['stopped', 'stop'],
    ['making', 'make'],
    ['running', 'run'],
    ['quickly', 'quick'],
    ["Anna's", 'anna'],
  ])('%s → includes %s', (input, lemma) => {
    expect(lemmaCandidates(input)).toContain(lemma);
  });

  it('always includes the word itself first', () => {
    expect(lemmaCandidates('Glass')[0]).toBe('glass');
    expect(lemmaCandidates('glass')).not.toContain('glas');
  });

  it('returns nothing for punctuation', () => {
    expect(lemmaCandidates('...')).toEqual([]);
  });
});

describe('segmentText', () => {
  it('splits paragraphs and assigns global indexes', () => {
    const { paragraphs, tokens } = segmentText('Hello there.\n\nGood  morning!');
    expect(paragraphs).toHaveLength(2);
    expect(tokens.map((t) => t.index)).toEqual([0, 1, 2, 3]);
    expect(paragraphs[1]?.[1]).toEqual({ index: 3, text: 'morning!', normalized: 'morning' });
  });
});

describe('chunkIndexes', () => {
  it('groups tokens into ranges', () => {
    expect(chunkIndexes(5, 2)).toEqual([
      [0, 1],
      [2, 3],
      [4, 4],
    ]);
  });

  it('clamps the chunk size to between 1 and 3', () => {
    expect(chunkIndexes(3, 10)).toEqual([[0, 2]]);
    expect(chunkIndexes(2, 0)).toEqual([
      [0, 0],
      [1, 1],
    ]);
  });
});

describe('chunkDurationMs', () => {
  it('scales with chunk size', () => {
    expect(chunkDurationMs(1, 240)).toBe(250);
    expect(chunkDurationMs(3, 240)).toBe(750);
  });

  it('never fires for a zero speed', () => {
    expect(chunkDurationMs(1, 0)).toBe(Number.POSITIVE_INFINITY);
  });
});
