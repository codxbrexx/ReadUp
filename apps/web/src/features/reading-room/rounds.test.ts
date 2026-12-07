import { LESSONS } from './lessons';
import { acceptsSentence, GAME_BANDS, makeRounds, ROUND_COUNT } from './rounds';

describe('reading curriculum', () => {
  it('has stable distinct lesson IDs and recoverable answers supported by each story', () => {
    expect(new Set(LESSONS.map((lesson) => lesson.id)).size).toBe(LESSONS.length);
    for (const lesson of LESSONS) {
      expect(lesson.parts.join('')).toBe(lesson.word);
      expect(new Set(lesson.choices).size).toBe(3);
      expect(lesson.choices).toContain(lesson.answer);
      expect(lesson.story).toContain(lesson.evidence);
    }
  });

  it.each([0, 0.45, 0.99999])('creates solvable, distinct rounds with randomness %s', (random) => {
    const source = jest.spyOn(Math, 'random').mockReturnValue(random);
    try {
      const rounds = makeRounds();
      expect(new Set(rounds.map((round) => round.lesson.id)).size).toBe(ROUND_COUNT);
      for (const { lesson, options, tiles } of rounds) {
        expect(new Set(options).size).toBe(3);
        expect(options).toContain(lesson.word);
        expect(tiles.join(' ')).not.toBe(lesson.sentence);
        expect([...tiles].sort()).toEqual(lesson.sentence.split(' ').sort());
      }
    } finally {
      source.mockRestore();
    }
  });
});

describe('band-specific word games', () => {
  it.each(GAME_BANDS)('provides distinct clues and solvable models in %s', (band) => {
    const rounds = makeRounds(band);
    expect(rounds).toHaveLength(3);
    for (const { lesson, tiles, options } of rounds) {
      expect(new Set(options).size).toBe(3);
      expect(options).toContain(lesson.word);
      expect(acceptsSentence(lesson, lesson.sentence)).toBe(true);
      if (lesson.alternate) {
        expect(lesson.alternate.split(' ').sort()).toEqual([...tiles].sort());
        expect(acceptsSentence(lesson, lesson.alternate)).toBe(true);
      }
    }
  });
});
