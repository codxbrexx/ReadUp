export interface PhrasePack {
  id: string;
  band: string;
  title: string;
  /** Meaningful phrase chunks for guided reading (Feature 6.3). */
  phrases: string[];
  meaningQuestion: string;
  meaningOptions: string[];
  correctIndex: number;
  /** Unseen transfer passage with matching clause structure, scored separately from rereading gains. */
  transferSentence: string;
  transferQuestion: string;
  transferOptions: string[];
  transferCorrectIndex: number;
}

export const PHRASE_PACKS: PhrasePack[] = [
  {
    id: 'phrase-detour-clauses',
    band: 'A2 / B1',
    title: 'Cause & Time Clauses (Detour)',
    phrases: [
      'Because Oak Bridge closed',
      'at seven this morning,',
      'the River Road bus',
      'took twelve extra minutes,',
      'yet everyone arrived on time.',
    ],
    meaningQuestion: 'Did the twelve-minute delay make riders late?',
    meaningOptions: ['Yes, everyone missed their stop', 'No, everyone still arrived on time'],
    correctIndex: 1,
    transferSentence:
      'Although heavy fog slowed the early ferry near the pier, all commuters reached the market before the opening bell.',
    transferQuestion: 'Did commuters reach the market before the opening bell?',
    transferOptions: ['Yes, before the opening bell', 'No, after noon'],
    transferCorrectIndex: 0,
  },
  {
    id: 'phrase-memory-clauses',
    band: 'B2 / C1',
    title: 'Contrast & Qualifying Clauses',
    phrases: [
      'While passive re-reading',
      'feels effortless and smooth,',
      'active retrieval from memory',
      'forces the brain to rebuild',
      'a far more durable trace.',
    ],
    meaningQuestion: 'Which habit builds a more durable memory trace?',
    meaningOptions: ['Passive re-reading', 'Active retrieval from memory'],
    correctIndex: 1,
    transferSentence:
      'Whereas skimming a summary only confirms familiarity, explaining an idea in your own words reveals gaps in understanding.',
    transferQuestion: 'What does explaining an idea in your own words accomplish?',
    transferOptions: ['It reveals gaps in understanding', 'It replaces reading the passage'],
    transferCorrectIndex: 0,
  },
];

export interface OralPracticeItem {
  id: string;
  band: string;
  title: string;
  text: string;
  pauseCues: string;
  comprehensionQuestion: string;
  options: string[];
  correctIndex: number;
}

export const ORAL_PRACTICE_ITEMS: OralPracticeItem[] = [
  {
    id: 'oral-dialogue-1',
    band: 'A2 / B1',
    title: 'Dialogue Pauses & Tone',
    text: '“Hold the gate,” Hannah called across the yard. “We can still catch the River Road bus if we leave right now.”',
    pauseCues: 'Notice the brief pause at the comma after “gate” and the rising urgency in the second sentence.',
    comprehensionQuestion: 'Why does Hannah ask to hold the gate?',
    options: ['To catch the River Road bus before it leaves', 'To wait for a delivery van'],
    correctIndex: 0,
  },
];

