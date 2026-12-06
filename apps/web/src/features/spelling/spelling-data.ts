export type SpellingBand = 'foundations' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type LanguageVariety = 'US' | 'UK';

export const SPELLING_BANDS: Array<{
  id: SpellingBand;
  label: string;
  focus: string;
  previewWord: string;
  previewCue: string;
}> = [
  {
    id: 'foundations',
    label: 'Foundations',
    focus: 'Three-sound words and common digraphs (sh, ch, th)',
    previewWord: 'ship',
    previewCue: 'Three sounds mapped to four letters: sh + i + p',
  },
  {
    id: 'A1',
    label: 'A1',
    focus: 'Short vowels and everyday consonant patterns',
    previewWord: 'cup',
    previewCue: 'I drink warm tea from a ___ in the morning.',
  },
  {
    id: 'A2',
    label: 'A2',
    focus: 'Silent-e drop and consonant doubling before -ing / -ed',
    previewWord: 'hoping',
    previewCue: 'hope → hoping (drop final e) vs hop → hopping (double p)',
  },
  {
    id: 'B1',
    label: 'B1',
    focus: 'Suffixes (-y to -ied) and common word endings',
    previewWord: 'carried',
    previewCue: 'carry → carried (change y after a consonant to i + ed)',
  },
  {
    id: 'B2',
    label: 'B2',
    focus: 'Weakly stressed syllables and US/UK spelling awareness',
    previewWord: 'definitely',
    previewCue: 'Built from finite + de- + -ly (avoid “definately”)',
  },
  {
    id: 'C1',
    label: 'C1',
    focus: 'Academic & professional double-consonant patterns',
    previewWord: 'accommodate',
    previewCue: 'Two c’s and two m’s: ac-com-mo-date',
  },
  {
    id: 'C2',
    label: 'C2',
    focus: 'Editorial house style, register, and accepted varieties',
    previewWord: 'practise / practice',
    previewCue: 'UK distinguishes verb (practise) from noun (practice); US uses practice for both',
  },
];

export interface SoundTileItem {
  id: string;
  band: SpellingBand;
  word: string;
  meaning: string;
  sentence: string;
  boxes: string[];
  tiles: string[];
  transferWord: string;
  transferBoxes: string[];
  transferTiles: string[];
  transferSentence: string;
}

export const SOUND_TILE_ITEMS: SoundTileItem[] = [
  {
    id: 'tile-ship',
    band: 'foundations',
    word: 'ship',
    meaning: 'A large boat that crosses the sea.',
    sentence: 'The cargo ship left the harbor at dawn.',
    boxes: ['sh', 'i', 'p'],
    tiles: ['sh', 's', 'i', 'p', 't', 'o'],
    transferWord: 'shop',
    transferBoxes: ['sh', 'o', 'p'],
    transferTiles: ['sh', 'ch', 'o', 'i', 'p', 't'],
    transferSentence: 'We bought fresh bread at the corner shop.',
  },
  {
    id: 'tile-chat',
    band: 'foundations',
    word: 'chat',
    meaning: 'To talk in a friendly, relaxed way.',
    sentence: 'Neighbors often chat by the garden gate.',
    boxes: ['ch', 'a', 't'],
    tiles: ['ch', 'sh', 'a', 'e', 't', 'p'],
    transferWord: 'chin',
    transferBoxes: ['ch', 'i', 'n'],
    transferTiles: ['ch', 'th', 'i', 'a', 'n', 'm'],
    transferSentence: 'He rested his chin on his hand while thinking.',
  },
  {
    id: 'tile-cup',
    band: 'A1',
    word: 'cup',
    meaning: 'A small round container used for drinking.',
    sentence: 'I put the blue cup on the wooden table.',
    boxes: ['c', 'u', 'p'],
    tiles: ['c', 'k', 'u', 'a', 'p', 'b'],
    transferWord: 'cap',
    transferBoxes: ['c', 'a', 'p'],
    transferTiles: ['c', 'k', 'a', 'u', 'p', 't'],
    transferSentence: 'She wore a warm wool cap in the wind.',
  },
];

export interface SpellingTarget {
  id: string;
  prompt: string;
  reviewPrompt: string;
  targetUS: string;
  targetUK: string;
  acceptedAlways?: string[];
  hint: string;
  commonMistakes?: Record<string, string>;
}

export interface PatternPack {
  id: string;
  band: SpellingBand;
  title: string;
  ruleSummary: string;
  contrasts: Array<{
    base: string;
    derived: string;
    highlight: string;
    note: string;
  }>;
  practice: SpellingTarget[];
  transfer: SpellingTarget;
}

export const PATTERN_PACKS: PatternPack[] = [
  {
    id: 'pack-foundations-cvc',
    band: 'foundations',
    title: 'Short-vowel CVC words',
    ruleSummary: 'Hear each of the three sounds from left to right and match one letter to each sound.',
    contrasts: [
      { base: 'm + a + t', derived: 'mat', highlight: 'a', note: 'Short /a/ sound in the middle.' },
      { base: 's + i + t', derived: 'sit', highlight: 'i', note: 'Short /i/ sound in the middle.' },
    ],
    practice: [
      {
        id: 'f-mat',
        prompt: 'Wipe your shoes on the door ___ before coming inside.',
        reviewPrompt: 'A small flat rug placed by a doorway: door ___.',
        targetUS: 'mat',
        targetUK: 'mat',
        hint: 'Three sounds: m - a - t.',
      },
      {
        id: 'f-pin',
        prompt: 'Use a small metal ___ to hold the notice on the board.',
        reviewPrompt: 'A sharp thin piece of metal for fastening paper: ___.',
        targetUS: 'pin',
        targetUK: 'pin',
        hint: 'Three sounds: p - i - n.',
      },
    ],
    transfer: {
      id: 'f-tin',
      prompt: 'Store the loose paper clips inside the small metal ___.',
      reviewPrompt: 'A light metal container or can: ___.',
      targetUS: 'tin',
      targetUK: 'tin',
      hint: 'Same short /i/ middle sound as sit and pin.',
    },
  },
  {
    id: 'pack-a1-short-vowels',
    band: 'A1',
    title: 'Everyday short vowels & initial c/k',
    ruleSummary: 'Before a, o, or u, English usually spells the /k/ sound with the letter c.',
    contrasts: [
      { base: 'c + u + p', derived: 'cup', highlight: 'c', note: 'c before u makes the hard /k/ sound.' },
      { base: 'c + a + p', derived: 'cap', highlight: 'c', note: 'c before a makes the hard /k/ sound.' },
    ],
    practice: [
      {
        id: 'a1-cup',
        prompt: 'She poured hot tea into a ceramic ___.',
        reviewPrompt: 'I drank cold water from a paper ___.',
        targetUS: 'cup',
        targetUK: 'cup',
        hint: 'Starts with c before u.',
        commonMistakes: {
          kup: 'Use the letter c before u for the /k/ sound: cup.',
        },
      },
      {
        id: 'a1-clock',
        prompt: 'Check the wall ___ to see if the bus is late.',
        reviewPrompt: 'An instrument that shows the time: ___.',
        targetUS: 'clock',
        targetUK: 'clock',
        hint: 'Ends with -ck after a short vowel.',
      },
    ],
    transfer: {
      id: 'a1-cot',
      prompt: 'The baby slept peacefully in a small wooden ___.',
      reviewPrompt: 'A light, narrow bed: ___.',
      targetUS: 'cot',
      targetUK: 'cot',
      hint: 'Starts with c before o.',
    },
  },
  {
    id: 'pack-a2-ing-endings',
    band: 'A2',
    title: 'Silent-e drop vs consonant doubling (-ing)',
    ruleSummary: 'Drop a final silent e before -ing (hope → hoping). Double a single final consonant after one short vowel (hop → hopping).',
    contrasts: [
      { base: 'hope', derived: 'hoping', highlight: 'ping', note: 'Drop silent e before adding -ing.' },
      { base: 'hop', derived: 'hopping', highlight: 'pping', note: 'Double the p to keep the short /o/ sound.' },
    ],
    practice: [
      {
        id: 'a2-hoping',
        prompt: 'We are ___ for clear weather before the trip begins.',
        reviewPrompt: 'Looking forward to something good (base: hope): ___.',
        targetUS: 'hoping',
        targetUK: 'hoping',
        hint: 'Start from hope: drop the silent e before -ing.',
        commonMistakes: {
          hopeing: 'Drop the silent e before adding -ing: hope → hoping.',
          hopping: 'Hopping (with two p’s) comes from hop. From hope, use one p: hoping.',
        },
      },
      {
        id: 'a2-planning',
        prompt: 'They are ___ a weekend hike through the valley.',
        reviewPrompt: 'Organizing steps in advance (base: plan): ___.',
        targetUS: 'planning',
        targetUK: 'planning',
        hint: 'Plan has one short vowel followed by one n, so double the n.',
        commonMistakes: {
          planing: 'Plan has a short /a/ vowel, so double the n: planning.',
        },
      },
    ],
    transfer: {
      id: 'a2-riding',
      prompt: 'She is ___ her bicycle home along the river path.',
      reviewPrompt: 'Travelling on a bicycle (base: ride): ___.',
      targetUS: 'riding',
      targetUK: 'riding',
      hint: 'Apply the same final-e rule as hope → hoping.',
      commonMistakes: {
        rideing: 'Drop the silent e on ride before adding -ing: riding.',
      },
    },
  },
  {
    id: 'pack-b1-y-endings',
    band: 'B1',
    title: 'Changing -y to -ied vs keeping -y',
    ruleSummary: 'When a verb ends in a consonant + y, change y to i before -ed (carry → carried). After a vowel + y, keep the y (play → played).',
    contrasts: [
      { base: 'carry', derived: 'carried', highlight: 'ied', note: 'Consonant r before y → change y to i + ed.' },
      { base: 'play', derived: 'played', highlight: 'yed', note: 'Vowel a before y → keep y + ed.' },
    ],
    practice: [
      {
        id: 'b1-carried',
        prompt: 'He ___ two heavy boxes of library books upstairs.',
        reviewPrompt: 'Past tense of carry: ___.',
        targetUS: 'carried',
        targetUK: 'carried',
        hint: 'Consonant r + y becomes -ied.',
        commonMistakes: {
          carryed: 'Change y after a consonant to i before -ed: carried.',
        },
      },
      {
        id: 'b1-studied',
        prompt: 'Mira ___ the map carefully before driving north.',
        reviewPrompt: 'Past tense of study: ___.',
        targetUS: 'studied',
        targetUK: 'studied',
        hint: 'Consonant d + y becomes -ied.',
        commonMistakes: {
          studyed: 'Change y after d to i before -ed: studied.',
        },
      },
    ],
    transfer: {
      id: 'b1-tried',
      prompt: 'We ___ a new route to avoid the morning traffic.',
      reviewPrompt: 'Past tense of try: ___.',
      targetUS: 'tried',
      targetUK: 'tried',
      hint: 'Apply the same consonant + y rule as carry → carried.',
      commonMistakes: {
        tryed: 'Change y after r to i before -ed: tried.',
      },
    },
  },
  {
    id: 'pack-b2-family-variety',
    band: 'B2',
    title: 'Unstressed vowels, word families & US/UK forms',
    ruleSummary: 'Link a tricky unstressed syllable to its root word (finite → definitely), and notice consistent US/UK spelling patterns.',
    contrasts: [
      { base: 'finite', derived: 'definitely', highlight: 'ite', note: 'Keeps the i from finite—never -ately.' },
      { base: 'color (US)', derived: 'colour (UK)', highlight: 'u', note: 'Both forms are accepted under your variety setting.' },
    ],
    practice: [
      {
        id: 'b2-definitely',
        prompt: 'We will ___ finish the reading report before Friday.',
        reviewPrompt: 'Without any doubt (related to finite): ___.',
        targetUS: 'definitely',
        targetUK: 'definitely',
        hint: 'Think of the root word finite: de + finite + ly.',
        commonMistakes: {
          definately: 'Remember the root word finite (with an i, not an a): definitely.',
          definatly: 'Include the e from finite and spell -itely: definitely.',
        },
      },
      {
        id: 'b2-colour',
        prompt: 'The bright ___ of the autumn leaves caught everyone’s eye.',
        reviewPrompt: 'Hue or shade of light (US or UK spelling): ___.',
        targetUS: 'color',
        targetUK: 'colour',
        acceptedAlways: ['color', 'colour'],
        hint: 'US uses color; UK uses colour.',
      },
    ],
    transfer: {
      id: 'b2-separate',
      prompt: 'Keep your reading notes in a ___ folder for quick review.',
      reviewPrompt: 'Set apart from others (contains “a rat” in the middle): ___.',
      targetUS: 'separate',
      targetUK: 'separate',
      hint: 'Notice -par- in the middle, not -per-.',
      commonMistakes: {
        seperate: 'Think of part / par: s-e-p-a-r-a-t-e.',
      },
    },
  },
  {
    id: 'pack-c1-academic-doubles',
    band: 'C1',
    title: 'Academic prefixes & double consonants',
    ruleSummary: 'Latin prefixes like ad- often assimilate to the root consonant (ad + commodate → accommodate), producing doubled letters.',
    contrasts: [
      { base: 'ac + commodate', derived: 'accommodate', highlight: 'cc · mm', note: 'Double c and double m.' },
      { base: 're + commend', derived: 'recommend', highlight: 'c · mm', note: 'One c, double m.' },
    ],
    practice: [
      {
        id: 'c1-accommodate',
        prompt: 'The seminar room can ___ up to forty participants comfortably.',
        reviewPrompt: 'Provide space or room for (two c’s, two m’s): ___.',
        targetUS: 'accommodate',
        targetUK: 'accommodate',
        hint: 'Two c’s and two m’s: ac-com-mo-date.',
        commonMistakes: {
          acommodate: 'Double both c and m: accommodate.',
          accomodate: 'Remember two c’s and two m’s: accommodate.',
        },
      },
      {
        id: 'c1-recommend',
        prompt: 'Which introductory novel would you ___ for an intermediate reader?',
        reviewPrompt: 'Suggest as good or suitable (one c, two m’s): ___.',
        targetUS: 'recommend',
        targetUK: 'recommend',
        hint: 'Prefix re- + commend (one c, two m’s).',
        commonMistakes: {
          reccommend: 'Use only one c after re-: recommend.',
          recomend: 'Commend keeps its double m: recommend.',
        },
      },
    ],
    transfer: {
      id: 'c1-occurrence',
      prompt: 'Such rapid progress in fluency is a rare ___.',
      reviewPrompt: 'An event or incident (two c’s, two r’s, -ence): ___.',
      targetUS: 'occurrence',
      targetUK: 'occurrence',
      hint: 'Double c, double r, and -ence ending.',
      commonMistakes: {
        occurence: 'Double both c and r before -ence: occurrence.',
        occurrance: 'Ends with -ence rather than -ance: occurrence.',
      },
    },
  },
  {
    id: 'pack-c2-editorial-style',
    band: 'C2',
    title: 'Register, variety & house-style consistency',
    ruleSummary: 'At advanced levels, distinguish actual misspellings from valid US/UK conventions and noun/verb pairs.',
    contrasts: [
      { base: 'practise (UK verb)', derived: 'practice (UK noun / US both)', highlight: 's / c', note: 'In UK usage, s is the verb and c is the noun.' },
      { base: 'judgment (US)', derived: 'judgement (UK alt)', highlight: 'e', note: 'Keep one convention consistent within a document.' },
    ],
    practice: [
      {
        id: 'c2-supersede',
        prompt: 'The revised guidelines will ___ the earlier edition next month.',
        reviewPrompt: 'Take the place of something older (-sede, not -cede): ___.',
        targetUS: 'supersede',
        targetUK: 'supersede',
        hint: 'The only common English word ending in -sede.',
        commonMistakes: {
          supercede: 'Supersede is spelled with an s (-sede), not a c.',
        },
      },
      {
        id: 'c2-travelling',
        prompt: 'The committee reviewed expenses for staff ___ between campuses.',
        reviewPrompt: 'Moving from one place to another (US: traveling, UK: travelling): ___.',
        targetUS: 'traveling',
        targetUK: 'travelling',
        acceptedAlways: ['traveling', 'travelling'],
        hint: 'US typically uses one l (traveling); UK doubles the l (travelling).',
      },
    ],
    transfer: {
      id: 'c2-conscientious',
      prompt: 'A ___ editor verifies quotations before approving publication.',
      reviewPrompt: 'Careful, thorough, and principled (con + sci + entious): ___.',
      targetUS: 'conscientious',
      targetUK: 'conscientious',
      hint: 'Notice sci in the middle, from science/conscience.',
      commonMistakes: {
        concientious: 'Include the s in sci: con-sci-en-tious.',
      },
    },
  },
];

export interface ContextChoiceItem {
  id: string;
  band: SpellingBand;
  contrastPair: [string, string];
  contrastNotes: [string, string];
  sentenceWithBlank: string;
  options: string[];
  correctOption: string;
  clueWord: string;
  explanation: string;
  recallSentence: string;
  recallTarget: string;
}

export const CONTEXT_CHOICE_ITEMS: ContextChoiceItem[] = [
  {
    id: 'ctx-their',
    band: 'A2',
    contrastPair: ['their (belongs to them)', 'there (a place) / they’re (they are)'],
    contrastNotes: [
      'They left their coats by the door.',
      'Put the books over there; they’re ready for review.',
    ],
    sentenceWithBlank: 'The students placed ___ notebooks on the front desk.',
    options: ['their', 'there', "they're"],
    correctOption: 'their',
    clueWord: 'notebooks',
    explanation: '“Notebooks” belongs to the students, so use the possessive form their.',
    recallSentence: 'The hikers packed ___ water bottles before sunrise.',
    recallTarget: 'their',
  },
  {
    id: 'ctx-affect-effect',
    band: 'B2',
    contrastPair: ['affect (verb: to influence)', 'effect (noun: a result)'],
    contrastNotes: [
      'Short breaks positively affect reading concentration.',
      'The quiet room had a calming effect on everyone.',
    ],
    sentenceWithBlank: 'Sleep quality can strongly ___ how fast you recall new vocabulary.',
    options: ['affect', 'effect'],
    correctOption: 'affect',
    clueWord: 'can strongly ___',
    explanation: 'The modal verb “can” needs a verb here: affect means to influence.',
    recallSentence: 'Regular reading practice has a lasting ___ on comprehension.',
    recallTarget: 'effect',
  },
  {
    id: 'ctx-principal-principle',
    band: 'C1',
    contrastPair: ['principal (main, or school leader)', 'principle (a rule or belief)'],
    contrastNotes: [
      'The principal reason for the detour was bridge repair.',
      'Active recall is a core principle of memory science.',
    ],
    sentenceWithBlank: 'Spaced repetition works on the ___ that retrieving a fading memory strengthens it.',
    options: ['principle', 'principal'],
    correctOption: 'principle',
    clueWord: 'works on the ___ that',
    explanation: 'A guiding rule or truth is a principle (think: rule ends in -le, principle ends in -le).',
    recallSentence: 'Cost was the ___ obstacle to expanding the library.',
    recallTarget: 'principal',
  },
];

export interface ProofreadErrorSpec {
  tokenIndex: number;
  expected: string[];
  rationale: string;
}

export interface ProofreadPassage {
  id: string;
  band: SpellingBand;
  title: string;
  instruction: string;
  tokens: string[];
  errors: ProofreadErrorSpec[];
  protectedNote?: string;
}

export const PROOFREAD_PASSAGES: ProofreadPassage[] = [
  {
    id: 'proof-message-1',
    band: 'B1',
    title: 'Library notice with two errors',
    instruction: 'Read the full note. Select any misspelled word to fix it, and leave correct names and words untouched.',
    tokens: [
      'Hi',
      'Sara,',
      'we',
      'recieved',
      'your',
      'book',
      'request',
      'and',
      'will',
      'seperate',
      'the',
      'two',
      'volumes',
      'for',
      'pickup',
      'tomorrow.',
    ],
    errors: [
      {
        tokenIndex: 3,
        expected: ['received'],
        rationale: 'After c, spell e before i: received.',
      },
      {
        tokenIndex: 9,
        expected: ['separate'],
        rationale: 'Separate has -par- in the middle, not -per-.',
      },
    ],
    protectedNote: 'Proper names like “Sara” are already correct and should not be edited.',
  },
  {
    id: 'proof-clean-control',
    band: 'B2',
    title: 'Clean control: check before editing',
    instruction: 'Not every message has a mistake. Read carefully and choose “Looks correct” if nothing needs changing.',
    tokens: [
      'The',
      'committee',
      'will',
      'definitely',
      'accommodate',
      'all',
      'visiting',
      'readers',
      'in',
      'the',
      'main',
      'hall.',
    ],
    errors: [],
    protectedNote: 'Every word in this sentence—including committee, definitely, and accommodate—is spelled accurately.',
  },
];

export interface AttemptEvaluation {
  correct: boolean;
  normalizedInput: string;
  acceptedForms: string[];
  feedback: string;
}

/**
 * Evaluates a learner's spelling attempt against accepted US/UK forms and common error explanations.
 */
export function evaluateSpellingAttempt(
  rawInput: string,
  target: Pick<SpellingTarget, 'targetUS' | 'targetUK' | 'acceptedAlways' | 'commonMistakes' | 'hint'>,
  variety: LanguageVariety,
): AttemptEvaluation {
  const normalizedInput = rawInput.trim().toLowerCase();
  const preferred = variety === 'UK' ? target.targetUK : target.targetUS;
  const accepted = Array.from(
    new Set([preferred, ...(target.acceptedAlways ?? [])].map((form) => form.toLowerCase())),
  );

  if (!normalizedInput) {
    return {
      correct: false,
      normalizedInput,
      acceptedForms: accepted,
      feedback: 'Type your spelling first, or choose Show hint if you need a clue.',
    };
  }

  if (accepted.includes(normalizedInput)) {
    const altNote =
      target.targetUS !== target.targetUK && accepted.length > 1
        ? ` (${target.targetUS} US / ${target.targetUK} UK both accepted)`
        : '';
    return {
      correct: true,
      normalizedInput,
      acceptedForms: accepted,
      feedback: `Correct: “${preferred}”${altNote}.`,
    };
  }

  const otherVariety = variety === 'UK' ? target.targetUS : target.targetUK;
  if (normalizedInput === otherVariety.toLowerCase()) {
    return {
      correct: false,
      normalizedInput,
      acceptedForms: accepted,
      feedback: `“${otherVariety}” is the ${variety === 'UK' ? 'US' : 'UK'} spelling; your ${variety} setting expects “${preferred}”.`,
    };
  }

  const targeted =
    target.commonMistakes && Object.hasOwn(target.commonMistakes, normalizedInput)
      ? target.commonMistakes[normalizedInput]
      : undefined;
  return {
    correct: false,
    normalizedInput,
    acceptedForms: accepted,
    feedback: targeted ?? `Not quite. Hint: ${target.hint}`,
  };
}

export interface ProofreadResult {
  caught: ProofreadErrorSpec[];
  missed: ProofreadErrorSpec[];
  unnecessaryEdits: Array<{ tokenIndex: number; original: string; proposed: string }>;
  cleanAccepted: boolean;
}

/**
 * Grades a proofreading submission, separating caught errors, missed errors, and unnecessary edits.
 */
export function evaluateProofread(
  passage: ProofreadPassage,
  edits: Record<number, string>,
): ProofreadResult {
  const errorByIndex = new Map(passage.errors.map((err) => [err.tokenIndex, err]));
  const caught: ProofreadErrorSpec[] = [];
  const missed: ProofreadErrorSpec[] = [];
  const unnecessaryEdits: Array<{ tokenIndex: number; original: string; proposed: string }> = [];

  for (const err of passage.errors) {
    const proposed = (edits[err.tokenIndex] ?? '').trim().toLowerCase();
    if (proposed && err.expected.some((exp) => exp.toLowerCase() === proposed)) {
      caught.push(err);
    } else {
      missed.push(err);
    }
  }

  for (const [rawIdx, rawProposed] of Object.entries(edits)) {
    const idx = Number(rawIdx);
    const original = passage.tokens[idx] ?? '';
    const proposed = rawProposed.trim();
    if (!proposed || proposed.toLowerCase() === original.toLowerCase()) continue;
    if (!errorByIndex.has(idx)) {
      unnecessaryEdits.push({ tokenIndex: idx, original, proposed });
    }
  }

  return {
    caught,
    missed,
    unnecessaryEdits,
    cleanAccepted: passage.errors.length === 0 && unnecessaryEdits.length === 0,
  };
}
