import {
  COMPARE_TASKS,
  EXHIBIT_TASKS,
  evaluateExhibitResponse,
  evaluateInferenceResponse,
  evaluateLiteralResponse,
  INFERENCE_TASKS,
  LITERAL_TASKS,
  SEQUENCE_TASKS,
  SUMMARY_TASKS,
  validateSequenceOrder,
} from './comprehension-data';

describe('Phase 5 Comprehension Engines & Packs', () => {
  it('accepts multiple valid orderings for independent sequence steps and flags broken precedence', () => {
    const breakfast = SEQUENCE_TASKS.find((t) => t.id === 'seq-tea-toast')!;
    expect(validateSequenceOrder(breakfast, ['boil', 'toast', 'serve']).valid).toBe(true);
    expect(validateSequenceOrder(breakfast, ['toast', 'boil', 'serve']).valid).toBe(true);

    const bad = validateSequenceOrder(breakfast, ['serve', 'boil', 'toast']);
    expect(bad.valid).toBe(false);
    if (!bad.valid) expect(bad.message).toContain('must come before');
  });

  it('detects narration-order confusion on flashback sequence tasks', () => {
    const rescue = SEQUENCE_TASKS.find((t) => t.id === 'seq-bridge-flashback')!;
    const narration = validateSequenceOrder(rescue, rescue.narrationOrder!);
    expect(narration.valid).toBe(false);
    if (!narration.valid) {
      expect(narration.isNarrationOrder).toBe(true);
      expect(narration.message).toContain('narration order');
    }
    expect(validateSequenceOrder(rescue, ['fog', 'radio', 'cheer']).valid).toBe(true);
  });

  it('preserves distinct source attribution even when sources share identical sentences', () => {
    const transit = COMPARE_TASKS.find((t) => t.id === 'cmp-transit-ridership')!;
    expect(transit.sources[0].sentences[0]!.text).toBe(transit.sources[1].sentences[0]!.text);
    expect(transit.sources[0].id).not.toBe(transit.sources[1].id);
    expect(transit.sources[0].sentences[0]!.anchorId).not.toBe(
      transit.sources[1].sentences[0]!.anchorId,
    );
  });

  it('validates exhibit lookups, equivalent units, and weekday vs Sunday cues', () => {
    const timetable = EXHIBIT_TASKS.find((t) => t.id === 'exh-bus-timetable')!;
    const weekdayWrong = evaluateExhibitResponse(timetable, '17:10', 'wk-last');
    expect(weekdayWrong.passed).toBe(false);
    expect(weekdayWrong.message).toContain('Weekday row');

    expect(evaluateExhibitResponse(timetable, '16:40', 'sun-last').passed).toBe(true);

    const study = EXHIBIT_TASKS.find((t) => t.id === 'exh-study-duration')!;
    expect(evaluateExhibitResponse(study, '30 minutes', 'gf-dur').passed).toBe(true);
    expect(evaluateExhibitResponse(study, '0.5 hours', 'gf-dur').passed).toBe(true);
    expect(evaluateExhibitResponse(study, '0.5 hour', 'gf-dur').passed).toBe(true);
    expect(evaluateExhibitResponse(study, '45 minutes', 'gf-dur').passed).toBe(false);
  });

  it('includes summary tasks with required concepts and model summaries', () => {
    for (const s of SUMMARY_TASKS) {
      expect(s.requiredConcepts.length).toBeGreaterThanOrEqual(3);
      expect(s.modelSummary.length).toBeGreaterThan(20);
    }
  });

  it('evaluates literal answers separately from multiple valid evidence sets (Phase 5.2)', () => {
    const desk = LITERAL_TASKS.find((t) => t.id === 'lit-letter-desk')!;
    const rightAnsWrongLine = evaluateLiteralResponse(desk, 0, 'On the desk', ['s1']);
    expect(rightAnsWrongLine.answerOk).toBe(true);
    expect(rightAnsWrongLine.evidenceOk).toBe(false);
    expect(rightAnsWrongLine.message).toContain('select stronger supporting');

    expect(evaluateLiteralResponse(desk, null, 'on the desk', ['s4']).evidenceOk).toBe(true);
    expect(evaluateLiteralResponse(desk, 0, '', ['s2']).evidenceOk).toBe(true);
  });

  it('accepts multiple defensible inference readings paired with matching internal clues (Phase 5.4)', () => {
    const memo = INFERENCE_TASKS.find((t) => t.id === 'inf-two-readings')!;
    expect(evaluateInferenceResponse(memo, 'clubs-left-uncertain', ['r1', 'r2']).passed).toBe(true);
    expect(evaluateInferenceResponse(memo, 'staff-improvising-south', ['r3', 'r4']).passed).toBe(true);
    // Right claim paired with wrong clues fails
    expect(evaluateInferenceResponse(memo, 'clubs-left-uncertain', ['r3', 'r4']).passed).toBe(false);
    // Outside-world distractor fails with clue prompt
    const outside = evaluateInferenceResponse(memo, 'parts-delayed-months', ['r1']);
    expect(outside.passed).toBe(false);
  });
});

