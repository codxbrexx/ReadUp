import {
  DECODABLE_STORY_PAIRS,
  DEFAULT_LEARNED_PATTERNS,
  EXCEPTION_WORDS,
  evaluateExceptionWordAttempt,
  evaluateStoryGap,
  findFirstGraphemeDifference,
  gradeStoryUnderstanding,
  resolveExceptionSpans,
} from './decoding-data';

describe('Feature 2.4: decodable stories with independent second read', () => {
  it('flags untaught digraph words for preview before suggesting an independent read', () => {
    const digraphPair = DECODABLE_STORY_PAIRS.find((p) => p.id === 'beth-seth-digraphs');
    expect(digraphPair).toBeDefined();

    const gap = evaluateStoryGap(digraphPair!.teaching, DEFAULT_LEARNED_PATTERNS);
    expect(gap.suggestPreviewFirst).toBe(true);
    expect(gap.missingPatterns).toEqual(expect.arrayContaining(['sh', 'th']));
    expect(gap.previewWords.map((item) => item.word)).toEqual(['ship', 'thin']);
  });

  it('uses Sam sat -> Tam sat transfer fixture and rejects copying Sam', () => {
    const pair = DECODABLE_STORY_PAIRS[0]!;
    expect(pair.teaching.lines[0]).toBe('Sam sat.');
    expect(pair.transfer.lines[0]).toBe('Tam sat.');

    const teachingResult = gradeStoryUnderstanding({
      story: pair.teaching,
      selectedChoice: 'Sam',
      usedSupport: true,
    });
    expect(teachingResult.correct).toBe(true);
    expect(teachingResult.mode).toBe('supported-understanding');
    expect(teachingResult.suggestUnseenTransfer).toBe(true);

    const copiedSamOnTransfer = gradeStoryUnderstanding({
      story: pair.transfer,
      selectedChoice: 'Sam',
      usedSupport: false,
    });
    expect(copiedSamOnTransfer.correct).toBe(false);
    expect(copiedSamOnTransfer.mode).toBe('needs-reread');
    expect(copiedSamOnTransfer.feedback).toContain('first story');

    const independentTam = gradeStoryUnderstanding({
      story: pair.transfer,
      selectedChoice: 'Tam',
      usedSupport: false,
    });
    expect(independentTam.correct).toBe(true);
    expect(independentTam.mode).toBe('independent-understanding');
  });
});

describe('Feature 2.5: common words with unexpected spellings', () => {
  it('marks s and d regular and ai unexpected in "said", and queues spelling review when spelled "sed"', () => {
    const said = EXCEPTION_WORDS.find((w) => w.word === 'said');
    expect(said).toBeDefined();

    const resolved = resolveExceptionSpans(said!, 'US');
    expect(resolved.spans).toEqual([
      expect.objectContaining({ letters: 's', regular: true }),
      expect.objectContaining({ letters: 'ai', regular: false }),
      expect.objectContaining({ letters: 'd', regular: true }),
    ]);

    const outcome = evaluateExceptionWordAttempt({
      item: said!,
      recognitionChoice: 'said',
      writtenAttempt: 'sed',
      modelRevealedBeforeAttempt: false,
    });
    expect(outcome.recognitionPassed).toBe(true);
    expect(outcome.writtenPassed).toBe(false);
    expect(outcome.evidenceLabel).toBe('written-review-queued');
    expect(outcome.closesWrittenReview).toBe(false);
    expect(outcome.queueSpellingCandidate).toBe(true);
    expect(outcome.firstDifference).toContain('expected "a", got "e"');
  });

  it('changes unexpected spans and notes when pronunciation variant changes ("been" US vs UK)', () => {
    const been = EXCEPTION_WORDS.find((w) => w.word === 'been');
    expect(been).toBeDefined();

    const us = resolveExceptionSpans(been!, 'US');
    const uk = resolveExceptionSpans(been!, 'UK');

    expect(us.spans.find((s) => s.letters === 'ee')?.regular).toBe(false);
    expect(uk.spans.find((s) => s.letters === 'ee')?.regular).toBe(true);
    expect(us.note).not.toBe(uk.note);
  });

  it('treats modeled retries as practice evidence without closing written review', () => {
    const said = EXCEPTION_WORDS.find((w) => w.word === 'said')!;

    const modeledOutcome = evaluateExceptionWordAttempt({
      item: said,
      recognitionChoice: 'said',
      writtenAttempt: 'said',
      modelRevealedBeforeAttempt: true,
    });
    expect(modeledOutcome.writtenPassed).toBe(true);
    expect(modeledOutcome.evidenceLabel).toBe('written-supported');
    expect(modeledOutcome.closesWrittenReview).toBe(false);

    const cleanDiff = findFirstGraphemeDifference('said', 'said');
    expect(cleanDiff).toBeNull();
  });
});

