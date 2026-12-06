import { ORAL_PRACTICE_ITEMS, PHRASE_PACKS } from './fluency-data';

describe('fluency-data (Phase 6 Phrase Reading & Oral Practice)', () => {
  it('provides phrase packs with guided clauses and unseen transfer checks', () => {
    expect(PHRASE_PACKS.length).toBeGreaterThanOrEqual(2);
    for (const pack of PHRASE_PACKS) {
      expect(pack.phrases.length).toBeGreaterThanOrEqual(3);
      expect(pack.meaningOptions[pack.correctIndex]).toBeTruthy();
      expect(pack.transferSentence.trim().length).toBeGreaterThan(15);
      expect(pack.transferOptions[pack.transferCorrectIndex]).toBeTruthy();
      // Transfer sentence must be genuinely distinct from the familiar phrase sentence.
      expect(pack.transferSentence.toLowerCase()).not.toBe(pack.phrases.join(' ').toLowerCase());
    }
  });

  it('provides optional private oral practice items with pause cues and comprehension checks', () => {
    expect(ORAL_PRACTICE_ITEMS.length).toBeGreaterThanOrEqual(1);
    for (const item of ORAL_PRACTICE_ITEMS) {
      expect(item.text.trim().length).toBeGreaterThan(15);
      expect(item.pauseCues.trim().length).toBeGreaterThan(10);
      expect(item.options[item.correctIndex]).toBeTruthy();
    }
  });
});

