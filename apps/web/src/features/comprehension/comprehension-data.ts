export interface SequenceEvent {
  id: string;
  label: string;
  cue: string;
}

export interface SequenceTask {
  id: string;
  version: string;
  band: string;
  title: string;
  chronologyNote: string;
  passage: string;
  events: SequenceEvent[];
  /** Directed pairs [earlierId, laterId]. Independent events have no edge between them. */
  requiredPrecedence: Array<[string, string]>;
  /** Optional known anti-pattern (e.g. narration order instead of event order in flashback). */
  narrationOrder?: string[];
  modelRetell: string;
  retellChecklist: string[];
}

export const SEQUENCE_TASKS: SequenceTask[] = [
  {
    id: 'seq-tea-toast',
    version: 'v1',
    band: 'A2',
    title: 'Morning Tea & Toast',
    chronologyNote: 'Procedure order: some preparation steps are independent.',
    passage:
      'To prepare breakfast quickly, fill the electric kettle and switch it on. While the water heats, you can toast two slices of whole-grain bread—either before or after starting the kettle. Once the water boils and the toast pops up, pour hot water over the tea leaves and serve everything warm.',
    events: [
      { id: 'serve', label: 'Pour boiling water over tea leaves and serve with toast', cue: '“Once the water boils and the toast pops up…”' },
      { id: 'boil', label: 'Fill the kettle and boil water', cue: '“fill the electric kettle and switch it on”' },
      { id: 'toast', label: 'Toast two slices of bread', cue: '“either before or after starting the kettle”' },
    ],
    requiredPrecedence: [
      ['boil', 'serve'],
      ['toast', 'serve'],
    ],
    modelRetell:
      'First heat the water and toast the bread (in either order). After both are ready, pour the hot water onto the tea and serve.',
    retellChecklist: [
      'Mentioned heating the water and toasting bread before serving.',
      'Did not imply one independent prep step had to finish before the other.',
    ],
  },
  {
    id: 'seq-bridge-flashback',
    version: 'v1',
    band: 'B1',
    title: 'The River Rescue (Event vs Narration Order)',
    chronologyNote: 'Order by when the events ACTUALLY happened in time, not the order they appear in the news report.',
    passage:
      'Residents cheered at noon as the lost rowboat reached River Road Pier safely. Earlier that morning at 7:30 AM, heavy fog had hidden the warning buoy near Oak Bridge. Seeing the boat drift off course at 8:15 AM, the ferry captain radioed the harbor patrol, who towed the boat back before midday.',
    events: [
      { id: 'cheer', label: 'Residents cheer as the boat reaches River Road Pier at noon', cue: '“at noon”' },
      { id: 'fog', label: 'Heavy fog hides the warning buoy near Oak Bridge', cue: '“Earlier that morning at 7:30 AM”' },
      { id: 'radio', label: 'The ferry captain radios harbor patrol', cue: '“at 8:15 AM”' },
    ],
    requiredPrecedence: [
      ['fog', 'radio'],
      ['radio', 'cheer'],
    ],
    narrationOrder: ['cheer', 'fog', 'radio'],
    modelRetell:
      'At 7:30 AM fog hid the buoy, then at 8:15 AM the ferry captain called harbor patrol, so by noon the boat returned safely.',
    retellChecklist: [
      'Placed the 7:30 AM fog before the 8:15 AM radio call.',
      'Placed the noon arrival last even though the article opened with it.',
    ],
  },
];

export type SequenceValidation =
  | { valid: true }
  | { valid: false; message: string; isNarrationOrder: boolean };

export function validateSequenceOrder(task: SequenceTask, orderedIds: string[]): SequenceValidation {
  if (orderedIds.length !== task.events.length || new Set(orderedIds).size !== task.events.length) {
    return { valid: false, message: 'Keep every event in the list before checking.', isNarrationOrder: false };
  }

  const pos = new Map(orderedIds.map((id, i) => [id, i]));
  for (const [beforeId, afterId] of task.requiredPrecedence) {
    const bPos = pos.get(beforeId);
    const aPos = pos.get(afterId);
    if (bPos === undefined || aPos === undefined || bPos > aPos) {
      const beforeEvent = task.events.find((e) => e.id === beforeId);
      const afterEvent = task.events.find((e) => e.id === afterId);
      const isNarrationOrder = Boolean(
        task.narrationOrder &&
          task.narrationOrder.every((id, idx) => orderedIds[idx] === id),
      );
      const prefix = isNarrationOrder
        ? 'That follows narration order rather than actual event time. '
        : '';
      return {
        valid: false,
        isNarrationOrder,
        message: `${prefix}Check the time clue: “${beforeEvent?.label}” (${beforeEvent?.cue}) must come before “${afterEvent?.label}”.`,
      };
    }
  }
  return { valid: true };
}

export interface SummaryTask {
  id: string;
  version: string;
  band: string;
  title: string;
  passage: string;
  scaffoldStarter: string;
  requiredConcepts: Array<{ id: string; label: string; explanation: string }>;
  distortionWarning: string;
  modelSummary: string;
}

export const SUMMARY_TASKS: SummaryTask[] = [
  {
    id: 'sum-detour-report',
    version: 'v1',
    band: 'B1',
    title: 'Summarize the River Road Detour',
    passage:
      'Oak Bridge closed on Monday morning for five days of cable inspections, forcing Route 4 buses onto River Road. Although morning commutes took twelve minutes longer than usual, the central library stayed open on schedule and attendance held steady all week.',
    scaffoldStarter: 'Because Oak Bridge closed for inspections, ... yet ...',
    requiredConcepts: [
      {
        id: 'cause',
        label: 'Named the bridge closure/inspection as the cause of the bus detour',
        explanation: 'Explains why Route 4 shifted onto River Road.',
      },
      {
        id: 'outcome',
        label: 'Stated that commutes took longer while the library stayed open normally',
        explanation: 'Captures both the travel delay and uninterrupted library service.',
      },
      {
        id: 'fidelity',
        label: 'Preserved the author’s claim without reversing it or adding invented facts',
        explanation: 'Accurate fidelity matters more than matching exact keywords.',
      },
    ],
    distortionWarning: 'Avoid saying the library closed or that buses stopped running.',
    modelSummary:
      'A five-day inspection closed Oak Bridge and detoured Route 4 buses along River Road, lengthening commutes by twelve minutes while the library remained open with steady attendance.',
  },
  {
    id: 'sum-memory-consolidation',
    version: 'v1',
    band: 'C1',
    title: 'Synthesize Sleep & Active Retrieval',
    passage:
      'New memories initially rely on a fragile hippocampal index. During slow-wave sleep, the brain replays recent patterns to consolidate them across durable neocortical networks. Awake learners strengthen this consolidation further through active retrieval spaced over days rather than passive re-reading, which creates an illusion of mastery.',
    scaffoldStarter: 'While new memories start as fragile traces, ...',
    requiredConcepts: [
      {
        id: 'sleep',
        label: 'Explained that slow-wave sleep consolidates fragile hippocampal traces into cortical networks',
        explanation: 'Core biological mechanism.',
      },
      {
        id: 'retrieval',
        label: 'Contrasted spaced active retrieval with passive re-reading’s illusion of mastery',
        explanation: 'Core practical takeaway.',
      },
      {
        id: 'fidelity',
        label: 'Kept the argument accurate without exaggerating or dropping qualifiers',
        explanation: 'Paraphrasing in your own words is encouraged.',
      },
    ],
    distortionWarning: 'Do not claim passive re-reading produces stronger long-term retention.',
    modelSummary:
      'Durable learning depends on both slow-wave sleep—which transfers fragile hippocampal memories to the neocortex—and spaced active retrieval, which outperforms passive re-reading.',
  },
];

export interface SourceDocument {
  id: string;
  label: string;
  author: string;
  date: string;
  genre: string;
  sentences: Array<{ anchorId: string; text: string }>;
}

export interface CompareTask {
  id: string;
  version: string;
  band: string;
  title: string;
  prompt: string;
  sources: [SourceDocument, SourceDocument];
  agreementPrompt: string;
  agreementOptions: string[];
  agreementCorrectIndex: number;
  causalPrompt: string;
  causalOptions: string[];
  causalCorrectIndex: number;
  requiredCitations: Array<{ sourceId: string; anchorId: string }>;
  explanation: string;
}

export const COMPARE_TASKS: CompareTask[] = [
  {
    id: 'cmp-transit-ridership',
    version: 'v1',
    band: 'B2',
    title: 'Transit Bulletin vs Commuter Survey',
    prompt: 'Compare what both documents agree happened with what caused the boarding change.',
    sources: [
      {
        id: 'src-bulletin',
        label: 'Source A · City Transit Bulletin',
        author: 'Municipal Transit Office',
        date: 'March 4',
        genre: 'Official notice',
        sentences: [
          { anchorId: 'a1', text: 'Morning buses ran along River Road during the Oak Bridge repair.' },
          { anchorId: 'a2', text: 'Recorded Route 4 boardings rose 9% compared with the prior week.' },
          { anchorId: 'a3', text: 'The office attributes this increase to growing enthusiasm for public transit.' },
        ],
      },
      {
        id: 'src-survey',
        label: 'Source B · Neighborhood Commuter Survey',
        author: 'Civic Transport Watch',
        date: 'March 6',
        genre: 'Field survey',
        sentences: [
          { anchorId: 'b1', text: 'Morning buses ran along River Road during the Oak Bridge repair.' },
          { anchorId: 'b2', text: 'Because the footpath over Oak Bridge was closed, regular walkers boarded Route 4 instead.' },
          { anchorId: 'b3', text: 'Combined walking and bus trips across the river remained unchanged overall.' },
        ],
      },
    ],
    agreementPrompt: 'What do both Source A and Source B agree happened?',
    agreementOptions: [
      'Morning buses ran along River Road during the Oak Bridge repair',
      'Total cross-river trips grew by 9% across all modes',
      'Enthusiasm for public transit permanently doubled',
    ],
    agreementCorrectIndex: 0,
    causalPrompt: 'Does Source A’s 9% boarding rise prove more people crossed the river overall?',
    causalOptions: [
      'Yes—higher bus boardings prove overall travel rose',
      'No—Source B shows walkers shifted onto buses while total trips stayed flat',
      'No—both sources say buses stopped running completely',
    ],
    causalCorrectIndex: 1,
    requiredCitations: [
      { sourceId: 'src-bulletin', anchorId: 'a2' },
      { sourceId: 'src-survey', anchorId: 'b2' },
    ],
    explanation:
      'Both sources share the fact that buses ran along River Road, but Source B explains that the 9% bus increase reflected displaced walkers rather than higher total travel. Notice that citing “Morning buses ran along River Road” preserves whether you selected Source A or Source B.',
  },
  {
    id: 'cmp-tree-canopy',
    version: 'v1',
    band: 'C1',
    title: 'City Press Release vs Thermal Audit',
    prompt: 'Separate correlation from causal proof across two urban-cooling documents.',
    sources: [
      {
        id: 'src-press',
        label: 'Source A · Parks Press Release',
        author: 'City Parks Dept.',
        date: 'July 12',
        genre: 'Press release',
        sentences: [
          { anchorId: 'p1', text: 'Districts with 30% tree canopy averaged 2.4°C cooler at noon.' },
          { anchorId: 'p2', text: 'Planting saplings in East Quarter will immediately cool sidewalks by 2.4°C this summer.' },
        ],
      },
      {
        id: 'src-audit',
        label: 'Source B · Independent Thermal Audit',
        author: 'Urban Climate Lab',
        date: 'July 18',
        genre: 'Technical audit',
        sentences: [
          { anchorId: 't1', text: 'Cooler districts already had mature trees, wider setbacks, and lighter-colored roofs.' },
          { anchorId: 't2', text: 'Newly planted saplings take 8–12 years to create significant noon shade.' },
          { anchorId: 't3', text: 'Current data cannot isolate how much cooling came from canopy alone versus building materials.' },
        ],
      },
    ],
    agreementPrompt: 'Which conclusion is best supported by combining both sources?',
    agreementOptions: [
      'Mature canopy correlates with cooler streets, but sapling planting will not cool sidewalks by 2.4°C this summer',
      'Saplings reach full canopy within two weeks of planting',
      'Roof color has zero relationship to street temperature',
    ],
    agreementCorrectIndex: 0,
    causalPrompt: 'Can we tell from Source A alone how much cooling came solely from trees?',
    causalOptions: [
      'Yes, the 2.4°C gap isolates trees completely',
      'Cannot tell from Source A alone—Source B identifies confounding building and roof differences',
    ],
    causalCorrectIndex: 1,
    requiredCitations: [
      { sourceId: 'src-press', anchorId: 'p1' },
      { sourceId: 'src-audit', anchorId: 't3' },
    ],
    explanation:
      'Source A shows an association across existing districts; Source B explains confounding variables (setbacks, roofs) and the 8–12 year lag for saplings.',
  },
];

export interface ExhibitCell {
  id: string;
  value: string;
}

export interface ExhibitTask {
  id: string;
  version: string;
  band: string;
  title: string;
  context: string;
  columns: string[];
  rows: Array<{ rowHeader: string; cells: ExhibitCell[] }>;
  footnote: string;
  question: string;
  expectedValues: string[];
  requiredCellId: string;
  unitHint: string;
  /** Map of distractor cellId -> targeted explanation (e.g. weekday vs Sunday cue). */
  cellCues: Record<string, string>;
}

export const EXHIBIT_TASKS: ExhibitTask[] = [
  {
    id: 'exh-bus-timetable',
    version: 'v1',
    band: 'A2 / B1',
    title: 'Route 4 River Road Timetable',
    context: 'Inspect the schedule and its footnote, type the requested time, and select the matching table cell.',
    columns: ['Day', 'First Bus', 'Peak Interval', 'Last Departure'],
    rows: [
      {
        rowHeader: 'Weekday',
        cells: [
          { id: 'wk-first', value: '06:00' },
          { id: 'wk-int', value: '12 min' },
          { id: 'wk-last', value: '17:10' },
        ],
      },
      {
        rowHeader: 'Saturday',
        cells: [
          { id: 'sat-first', value: '07:15' },
          { id: 'sat-int', value: '20 min' },
          { id: 'sat-last', value: '17:00' },
        ],
      },
      {
        rowHeader: 'Sunday*',
        cells: [
          { id: 'sun-first', value: '08:30' },
          { id: 'sun-int', value: '30 min' },
          { id: 'sun-last', value: '16:40' },
        ],
      },
    ],
    footnote: '* Express Sunday trips skip Hilltop Stop after 15:00.',
    question: 'What time is the last Sunday departure?',
    expectedValues: ['16:40', '4:40 pm', '4:40pm'],
    requiredCellId: 'sun-last',
    unitHint: 'Use 24-hour time (e.g. 16:40) or standard clock format.',
    cellCues: {
      'wk-last': '17:10 is on the Weekday row. Check the Sunday* row instead.',
      'sat-last': '17:00 is on the Saturday row. Check the Sunday* row instead.',
      'sun-first': '08:30 is the First Bus on Sunday, not the Last Departure.',
    },
  },
  {
    id: 'exh-study-duration',
    version: 'v1',
    band: 'B2 / C1',
    title: 'Library Reading Lab Utilization',
    context: 'Compare units carefully across columns and check the note below the table.',
    columns: ['Session Type', 'Average Block', 'Capacity', 'Notes'],
    rows: [
      {
        rowHeader: 'Silent Study',
        cells: [
          { id: 'ss-dur', value: '45 min' },
          { id: 'ss-cap', value: '24 seats' },
          { id: 'ss-note', value: 'No audio' },
        ],
      },
      {
        rowHeader: 'Guided Fluency*',
        cells: [
          { id: 'gf-dur', value: '30 min' },
          { id: 'gf-cap', value: '8 seats' },
          { id: 'gf-note', value: 'Includes 5 min recap' },
        ],
      },
    ],
    footnote: '* Equivalent durations (e.g., 30 minutes or 0.5 hours) are accepted.',
    question: 'How long is an average Guided Fluency block? (Equivalent time units accepted.)',
    expectedValues: ['30 min', '30 minutes', '0.5 hours', '0.5 hr', '0.5h'],
    requiredCellId: 'gf-dur',
    unitHint: 'Include units such as “30 minutes” or “0.5 hours”.',
    cellCues: {
      'ss-dur': '45 min is the Silent Study row, not Guided Fluency*.',
      'gf-cap': '8 seats is Capacity, not Average Block.',
    },
  },
];

function normalizeDurationMinutes(raw: string): number | null {
  const match = raw
    .trim()
    .toLowerCase()
    .match(/^(\d+(?:\.\d+)?)\s*(min|mins|minute|minutes|hr|hrs|hour|hours|h|m)$/);
  if (!match) return null;
  const val = Number(match[1]);
  if (!Number.isFinite(val)) return null;
  const unit = match[2]!;
  if (unit.startsWith('h')) return Math.round(val * 60 * 1000) / 1000;
  return Math.round(val * 1000) / 1000;
}

export function evaluateExhibitResponse(
  task: ExhibitTask,
  rawAnswer: string,
  selectedCellId: string | null,
): { passed: boolean; message: string } {
  const normalized = rawAnswer.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!normalized) {
    return { passed: false, message: 'Enter an answer and select the supporting table cell.' };
  }
  if (!selectedCellId) {
    return { passed: false, message: 'Select the table cell that contains your evidence.' };
  }

  const cue = task.cellCues[selectedCellId];
  if (cue) {
    return { passed: false, message: cue };
  }

  const typedMinutes = normalizeDurationMinutes(normalized);
  const answerMatches = task.expectedValues.some((v) => {
    if (v.toLowerCase() === normalized) return true;
    const expectedMinutes = normalizeDurationMinutes(v);
    return typedMinutes !== null && expectedMinutes !== null && Math.abs(typedMinutes - expectedMinutes) < 0.01;
  });
  const cellMatches = selectedCellId === task.requiredCellId;

  if (answerMatches && cellMatches) {
    return { passed: true, message: 'Verified: both your value and table evidence cell match.' };
  }
  if (!cellMatches) {
    return {
      passed: false,
      message: 'Check which row and column intersection answers the question.',
    };
  }
  return {
    passed: false,
    message: `You picked the right cell, but check the typed value/unit. ${task.unitHint}`,
  };
}

/* ---------------- Phase 5.2: Literal comprehension & finding evidence ---------------- */

export interface NumberedSentence {
  id: string;
  label: string;
  text: string;
}

export interface LiteralEvidenceTask {
  id: string;
  version: string;
  band: string;
  title: string;
  sentences: NumberedSentence[];
  question: string;
  answerOptions: string[];
  correctAnswerIndex: number;
  acceptedAnswersText: string[];
  /** Multiple acceptable sets of supporting sentence IDs (e.g. [['s2'], ['s4']]). */
  acceptedEvidenceSets: string[][];
  rereadCue: string;
  explanation: string;
}

export const LITERAL_TASKS: LiteralEvidenceTask[] = [
  {
    id: 'lit-letter-desk',
    version: 'v1',
    band: 'A2 / B1',
    title: 'The Courier Letter',
    sentences: [
      { id: 's1', label: 'S1', text: 'Ms. Alvarez sorted the morning courier deliveries before unlocking the library gate.' },
      { id: 's2', label: 'S2', text: 'She placed the sealed city letter beside the brass lamp on the front desk.' },
      { id: 's3', label: 'S3', text: 'A parcel of science atlases stayed by the back storeroom door.' },
      { id: 's4', label: 'S4', text: 'Ten minutes later, Tariq noticed the sealed letter waiting on the desk.' },
    ],
    question: 'Where was the sealed city letter left?',
    answerOptions: ['On the desk', 'By the back storeroom door', 'Outside the library gate'],
    correctAnswerIndex: 0,
    acceptedAnswersText: ['on the desk', 'on the front desk', 'beside the brass lamp on the front desk'],
    acceptedEvidenceSets: [['s2'], ['s4'], ['s2', 's4']],
    rereadCue: 'Look closely at S2 or S4 to verify where the letter itself was placed or found.',
    explanation: 'Both S2 (“beside the brass lamp on the front desk”) and S4 (“waiting on the desk”) independently establish the location.',
  },
  {
    id: 'lit-archive-loan',
    version: 'v1',
    band: 'B2 / C1',
    title: 'Archive Loan Policy Scope',
    sentences: [
      { id: 's1', label: 'S1', text: 'Standard circulating paperbacks may be borrowed for twenty-one days with two renewals.' },
      { id: 's2', label: 'S2', text: 'Local-history folders from the 1920s must remain inside the reading room.' },
      { id: 's3', label: 'S3', text: 'Readers may inspect those folders for two hours upon request.' },
      { id: 's4', label: 'S4', text: 'Reference microfilms are restricted to two-hour blocks, and fragile glass plates require archivist supervision.' },
      { id: 's5', label: 'S5', text: 'Readers may inspect those folders for two hours upon request.' },
    ],
    question: 'How long may a reader inspect a 1920s local-history folder inside the reading room?',
    answerOptions: ['Two hours', 'Twenty-one days', 'Overnight'],
    correctAnswerIndex: 0,
    acceptedAnswersText: ['two hours', '2 hours', 'for two hours'],
    acceptedEvidenceSets: [['s3'], ['s5'], ['s2', 's3'], ['s2', 's5']],
    rereadCue: 'Notice S1 covers circulating paperbacks, whereas S2–S3 (and S5) specify the local-history folders.',
    explanation: 'S1 applies to paperbacks; S3 and S5 explicitly state the two-hour reading-room inspection window for folders.',
  },
];

export function evaluateLiteralResponse(
  task: LiteralEvidenceTask,
  selectedOptionIndex: number | null,
  typedAnswer: string,
  selectedEvidenceIds: string[],
): { answerOk: boolean; evidenceOk: boolean; message: string } {
  const normTyped = typedAnswer.trim().toLowerCase().replace(/\s+/g, ' ');
  const answerOk =
    selectedOptionIndex === task.correctAnswerIndex ||
    (normTyped.length > 0 && task.acceptedAnswersText.some((a) => normTyped === a.toLowerCase()));

  const pickedSet = new Set(selectedEvidenceIds);
  const evidenceOk =
    pickedSet.size > 0 &&
    task.acceptedEvidenceSets.some(
      (validSet) => pickedSet.size === validSet.length && validSet.every((id) => pickedSet.has(id)),
    );

  if (answerOk && evidenceOk) {
    return { answerOk: true, evidenceOk: true, message: 'Verified: both your answer and supporting evidence match.' };
  }
  if (answerOk && !evidenceOk) {
    return {
      answerOk: true,
      evidenceOk: false,
      message: `Your answer earns credit—now select stronger supporting sentence(s). ${task.rereadCue}`,
    };
  }
  if (!answerOk && evidenceOk) {
    return {
      answerOk: false,
      evidenceOk: true,
      message: 'You highlighted strong supporting evidence! Check what your selected answer states.',
    };
  }
  return {
    answerOk: false,
    evidenceOk: false,
    message: `Neither answer nor evidence matched yet. ${task.rereadCue}`,
  };
}

/* ---------------- Phase 5.4: Inference, viewpoint & implied meaning ---------------- */

export interface InferenceInterpretation {
  claimId: string;
  claimText: string;
  /** Multiple acceptable internal clue sets that defend this claim. */
  acceptedClueSets: string[][];
  reasoningChain: string;
}

export interface InferenceDistractor {
  claimId: string;
  claimText: string;
  kind: 'unsupported-outside' | 'contradicted';
  feedback: string;
}

export interface InferenceTask {
  id: string;
  version: string;
  band: string;
  title: string;
  sentences: NumberedSentence[];
  prompt: string;
  interpretations: InferenceInterpretation[];
  distractors: InferenceDistractor[];
  counterexampleNote: string;
}

export const INFERENCE_TASKS: InferenceTask[] = [
  {
    id: 'inf-clock-blanket',
    version: 'v1',
    band: 'A2 / B1',
    title: 'Packing Up by the River',
    sentences: [
      { id: 'c1', label: 'C1', text: 'Maya laid the blue picnic blanket beside the willow tree at four o’clock.' },
      { id: 'c2', label: 'C2', text: 'Ten minutes later, dark storm clouds rolled over the ridge and the wind turned cold.' },
      { id: 'c3', label: 'C3', text: 'She glanced twice at her wristwatch and began folding the blanket briskly.' },
      { id: 'c4', label: 'C4', text: '“Grab the thermos,” she called out, zipping her backpack before the first drops fell.' },
    ],
    prompt: 'Which inference is best supported by internal clues in the passage?',
    interpretations: [
      {
        claimId: 'storm-hurry',
        claimText: 'Maya is hurrying to pack up before rain begins or time runs short.',
        acceptedClueSets: [['c2', 'c3'], ['c2', 'c4'], ['c2', 'c3', 'c4']],
        reasoningChain: 'Clues C2–C4 (dark storm clouds, cold wind, checking wristwatch twice, zipping before first drops) → Reasoning: she expects rain soon → Conclusion: she packs hastily to avoid getting soaked.',
      },
    ],
    distractors: [
      {
        claimId: 'train-station',
        claimText: 'Maya is walking to catch the 5:15 train at Oak Station.',
        kind: 'unsupported-outside',
        feedback: 'What in the passage establishes a train or Oak Station? Stick to clues written inside the excerpt rather than outside assumptions.',
      },
      {
        claimId: 'staying-all-evening',
        claimText: 'Maya plans to stay by the willow tree until sunset.',
        kind: 'contradicted',
        feedback: 'C3–C4 show her folding the blanket and packing up, which goes against staying.',
      },
    ],
    counterexampleNote: 'A claim like “heading to Oak Station” sounds plausible in daily life, but zero lines in the excerpt mention a train or station.',
  },
  {
    id: 'inf-two-readings',
    version: 'v1',
    band: 'B2 / C1',
    title: 'The Quiet Reading Room Memo',
    sentences: [
      { id: 'r1', label: 'R1', text: 'After Monday’s heating failure, the director locked the west wing and hung a brief notice reading “Closed until parts arrive.”' },
      { id: 'r2', label: 'R2', text: 'Three evening book clubs normally met there, yet no alternative rooms or dates were posted beneath the sign.' },
      { id: 'r3', label: 'R3', text: 'However, the custodian had already moved twelve folding chairs into the sunlit south gallery that morning.' },
      { id: 'r4', label: 'R4', text: 'By noon, volunteers were taping fresh directional arrows along the south hallway.' },
    ],
    prompt: 'Select a defensible interpretation and pair it with the clue lines that support it.',
    interpretations: [
      {
        claimId: 'clubs-left-uncertain',
        claimText: 'Book-club members reading only the west-wing notice would not know where to meet.',
        acceptedClueSets: [['r1', 'r2']],
        reasoningChain: 'Clues R1–R2 (“Closed until parts arrive” with no alternate room posted) → Reasoning: visitors at that door lack relocation details → Conclusion: they are left uncertain by the notice itself.',
      },
      {
        claimId: 'staff-improvising-south',
        claimText: 'Staff and volunteers are quietly preparing the south gallery as a substitute meeting space.',
        acceptedClueSets: [['r3', 'r4']],
        reasoningChain: 'Clues R3–R4 (chairs moved into south gallery + directional arrows taped) → Reasoning: seating plus wayfinding signals a substitute room → Conclusion: sessions are being shifted south.',
      },
    ],
    distractors: [
      {
        claimId: 'parts-delayed-months',
        claimText: 'The replacement heating parts will be delayed for several months.',
        kind: 'unsupported-outside',
        feedback: 'The memo says “until parts arrive” with no timeline—do not extrapolate months without textual evidence.',
      },
    ],
    counterexampleNote: 'Both “uncertain notice” (R1–R2) and “relocation prep” (R3–R4) are defensible if paired with their matching clues.',
  },
];

export function evaluateInferenceResponse(
  task: InferenceTask,
  selectedClaimId: string | null,
  selectedClueIds: string[],
): {
  passed: boolean;
  interpretation?: InferenceInterpretation;
  message: string;
} {
  if (!selectedClaimId) {
    return { passed: false, message: 'Choose an inference claim before checking.' };
  }
  const distractor = task.distractors.find((d) => d.claimId === selectedClaimId);
  if (distractor) {
    return { passed: false, message: distractor.feedback };
  }
  const interpretation = task.interpretations.find((i) => i.claimId === selectedClaimId);
  if (!interpretation) {
    return { passed: false, message: 'Select one of the listed claims.' };
  }

  const clueSet = new Set(selectedClueIds);
  const matched =
    clueSet.size > 0 &&
    interpretation.acceptedClueSets.some(
      (valid) => clueSet.size === valid.length && valid.every((id) => clueSet.has(id)),
    );

  if (!matched) {
    return {
      passed: false,
      interpretation,
      message: 'Your claim is plausible, but choose the exact clue line(s) from the text that establish it.',
    };
  }
  return {
    passed: true,
    interpretation,
    message: 'Strong match: your claim is grounded in internal passage clues.',
  };
}

