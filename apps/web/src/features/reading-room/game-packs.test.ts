import {
  ADVENTURE_STORIES,
  DETECTIVE_CASES,
  evaluateDetectiveCase,
  findShortestLadderPath,
  LADDER_PACKS,
  validateAdventureGraph,
  validateLadderStep,
} from './game-packs';

describe('Phase 7 Game Packs & Graph Validation', () => {
  it('verifies every Word Ladder start and goal are connected in its lexicon', () => {
    for (const pack of LADDER_PACKS) {
      const shortest = findShortestLadderPath(pack, pack.start, pack.goal);
      expect(shortest).not.toBeNull();
      expect(shortest![0]).toBe(pack.start);
      expect(shortest![shortest!.length - 1]).toBe(pack.goal);
    }
  });

  it('accepts multiple valid Word Ladder routes and rejects invalid jumps', () => {
    const catDog = LADDER_PACKS.find((p) => p.id === 'ladder-cat-dog')!;

    // Route 1: cat -> cot -> dot -> dog
    expect(validateLadderStep(catDog, 'cat', 'cot').valid).toBe(true);
    expect(validateLadderStep(catDog, 'cot', 'dot').valid).toBe(true);
    expect(validateLadderStep(catDog, 'dot', 'dog').valid).toBe(true);

    // Route 2: cat -> cot -> cog -> dog
    expect(validateLadderStep(catDog, 'cot', 'cog').valid).toBe(true);
    expect(validateLadderStep(catDog, 'cog', 'dog').valid).toBe(true);

    // Direct jump cat -> dog fails because multiple positions changed
    const direct = validateLadderStep(catDog, 'cat', 'dog');
    expect(direct.valid).toBe(false);
    if (!direct.valid) expect(direct.reason).toContain('Multiple positions changed');

    // Out-of-pack word cut fails with clear explanation
    const outOfPack = validateLadderStep(catDog, 'cat', 'cut');
    expect(outOfPack.valid).toBe(false);
    if (!outOfPack.valid) expect(outOfPack.reason).toContain('outside this reviewed pack');
  });

  it('evaluates Story Detective clues, partial feedback, and alternate clue sets', () => {
    const umbrella = DETECTIVE_CASES.find((c) => c.id === 'case-wet-umbrella')!;
    // Correct conclusion with irrelevant clue s2 -> missing-evidence
    expect(evaluateDetectiveCase(umbrella, 'rain', ['s2']).status).toBe('missing-evidence');
    // Correct conclusion with s3 -> solved
    expect(evaluateDetectiveCase(umbrella, 'rain', ['s3']).status).toBe('solved');

    const bus = DETECTIVE_CASES.find((c) => c.id === 'case-bridge-detour')!;
    // Both [b2, b3] and [b2, b4] are accepted
    expect(evaluateDetectiveCase(bus, 'detour', ['b2', 'b3']).status).toBe('solved');
    expect(evaluateDetectiveCase(bus, 'detour', ['b2', 'b4']).status).toBe('solved');

    const witness = DETECTIVE_CASES.find((c) => c.id === 'case-conflicting-times')!;
    expect(evaluateDetectiveCase(witness, 'uncertain', ['w4']).status).toBe('solved');
  });

  it('validates every Choose-Your-Path adventure story graph has no broken links or dead-end loops', () => {
    for (const story of ADVENTURE_STORIES) {
      const check = validateAdventureGraph(story);
      expect(check.errors).toEqual([]);
      expect(check.valid).toBe(true);
    }
  });
});

