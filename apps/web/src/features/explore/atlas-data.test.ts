import {
  BAND_ATLAS,
  evaluateReadingSampler,
  PARALLEL_VERSIONS,
} from './atlas-data';

describe('Phase 1 Level Atlas, Parallel Texts, and Sampler', () => {
  it('covers all seven bands with valid reading and spelling previews', () => {
    expect(BAND_ATLAS.map((b) => b.band)).toEqual([
      'foundations',
      'A1',
      'A2',
      'B1',
      'B2',
      'C1',
      'C2',
    ]);
    for (const sample of BAND_ATLAS) {
      expect(sample.readingOptions[sample.readingCorrectIndex]).toBeDefined();
      expect(sample.spellingAnswer.length).toBeGreaterThan(0);
    }
  });

  it('keeps shared parallel topic facts across all 7 levels and marks advanced-only evidence anchors', () => {
    expect(PARALLEL_VERSIONS).toHaveLength(7);
    const a2 = PARALLEL_VERSIONS.find((v) => v.band === 'A2')!;
    const c1 = PARALLEL_VERSIONS.find((v) => v.band === 'C1')!;
    expect(a2.sections.some((s) => s.anchorId === 'evidence')).toBe(false);
    expect(c1.sections.some((s) => s.anchorId === 'evidence')).toBe(true);
    for (const v of PARALLEL_VERSIONS) {
      expect(v.options[v.correctIndex]).toBeDefined();
    }
  });

  it('evaluates placement sampler blocks and discloses limited evidence when skipped', () => {
    const partial = evaluateReadingSampler('intermediate', [1, undefined, undefined]);
    expect(partial.limitedEvidence).toBe(true);
    expect(partial.message).toContain('Limited evidence');

    const up = evaluateReadingSampler('intermediate', [1, 1, 0]);
    expect(up.limitedEvidence).toBe(false);
    expect(up.suggestedLevel).toBe('advanced');

    const keep = evaluateReadingSampler('intermediate', [1, 1, 2]);
    expect(keep.suggestedLevel).toBe('intermediate');

    const down = evaluateReadingSampler('intermediate', [0, 2, 2]);
    expect(down.suggestedLevel).toBe('basic');
  });
});

