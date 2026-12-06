import {
  CONTEXT_CHOICE_ITEMS,
  evaluateProofread,
  evaluateSpellingAttempt,
  PATTERN_PACKS,
  PROOFREAD_PASSAGES,
  SOUND_TILE_ITEMS,
  SPELLING_BANDS,
} from './spelling-data';
import { addDaysIso, notebookCardKey } from './spelling-store';

describe('Spelling Studio curriculum and grading', () => {
  it('provides a reviewed pattern pack for every advertised spelling band', () => {
    for (const band of SPELLING_BANDS) {
      const pack = PATTERN_PACKS.find((p) => p.band === band.id);
      expect(pack).toBeDefined();
      expect(pack!.contrasts.length).toBeGreaterThanOrEqual(2);
      expect(pack!.practice.length).toBeGreaterThanOrEqual(2);
      expect(pack!.transfer.targetUS.length).toBeGreaterThan(0);
    }
  });

  it('keeps transfer items out of worked examples and previews', () => {
    for (const pack of PATTERN_PACKS) {
      const previewWords = pack.contrasts.map((c) => c.derived.toLowerCase());
      expect(previewWords).not.toContain(pack.transfer.targetUS.toLowerCase());
    }
    for (const tile of SOUND_TILE_ITEMS) {
      expect(tile.word).not.toBe(tile.transferWord);
      expect(tile.boxes.join('')).toBe(tile.word);
      expect(tile.transferBoxes.join('')).toBe(tile.transferWord);
    }
  });

  it('evaluates US/UK variants and targeted common mistakes accurately', () => {
    const b2Pack = PATTERN_PACKS.find((p) => p.band === 'B2')!;
    const colourItem = b2Pack.practice.find((p) => p.id === 'b2-colour')!;
    expect(evaluateSpellingAttempt('color', colourItem, 'US').correct).toBe(true);
    expect(evaluateSpellingAttempt('colour', colourItem, 'UK').correct).toBe(true);
    expect(evaluateSpellingAttempt('colour', colourItem, 'US').correct).toBe(true);

    const a2Pack = PATTERN_PACKS.find((p) => p.band === 'A2')!;
    const hopingItem = a2Pack.practice.find((p) => p.id === 'a2-hoping')!;
    const hopeing = evaluateSpellingAttempt('hopeing', hopingItem, 'US');
    expect(hopeing.correct).toBe(false);
    expect(hopeing.feedback).toContain('Drop the silent e');

    // __proto__ must never leak Object.prototype properties as feedback
    const protoAttempt = evaluateSpellingAttempt('__proto__', hopingItem, 'US');
    expect(protoAttempt.correct).toBe(false);
    expect(typeof protoAttempt.feedback).toBe('string');
    expect(protoAttempt.feedback).toContain('Hint:');

    const c2Pack = PATTERN_PACKS.find((p) => p.band === 'C2')!;
    const supersede = c2Pack.practice.find((p) => p.id === 'c2-supersede')!;
    expect(evaluateSpellingAttempt('supersede', supersede, 'US').correct).toBe(true);
    expect(evaluateSpellingAttempt('supercede', supersede, 'US').feedback).toContain('-sede');
  });

  it('separates caught errors, missed errors, and unnecessary edits in proofreading', () => {
    const msg = PROOFREAD_PASSAGES.find((p) => p.id === 'proof-message-1')!;
    // Fix recieved -> received (index 3), unnecessarily change Sara, (index 1) -> Sarah, miss seperate (index 9)
    const result = evaluateProofread(msg, { 1: 'Sarah,', 3: 'received' });
    expect(result.caught).toHaveLength(1);
    expect(result.missed).toHaveLength(1);
    expect(result.unnecessaryEdits).toHaveLength(1);
    expect(result.unnecessaryEdits[0]?.original).toBe('Sara,');

    const clean = PROOFREAD_PASSAGES.find((p) => p.id === 'proof-clean-control')!;
    const cleanResult = evaluateProofread(clean, {});
    expect(cleanResult.cleanAccepted).toBe(true);
    expect(cleanResult.missed).toHaveLength(0);
    expect(cleanResult.unnecessaryEdits).toHaveLength(0);
  });

  it('has valid context choice items and deterministic notebook card keys', () => {
    for (const item of CONTEXT_CHOICE_ITEMS) {
      expect(item.options).toContain(item.correctOption);
    }
    expect(notebookCardKey(' Cup ', 'US')).toBe('cup::US');
    const due = addDaysIso(1, new Date('2026-12-07T12:00:00.000Z'));
    expect(due.startsWith('2026-12-08')).toBe(true);
  });
});

