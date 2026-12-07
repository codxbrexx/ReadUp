import type { LanguageVariety, SpellingBand } from '@/features/spelling/spelling-data';

export interface StoryPreviewWord {
  word: string;
  pattern: string;
  note: string;
}

export interface DecodableStory {
  id: string;
  title: string;
  levelLabel: 'Foundations' | 'A1' | 'A2';
  requiredPatterns: string[];
  previewWords: StoryPreviewWord[];
  lines: string[];
  question: {
    prompt: string;
    choices: string[];
    answer: string;
    evidenceLineIndex: number;
    distractorFeedback?: Record<string, string>;
  };
}

export interface DecodableStoryPair {
  id: string;
  label: string;
  focus: string;
  teaching: DecodableStory;
  transfer: DecodableStory;
}

export const DEFAULT_LEARNED_PATTERNS = ['s', 'a', 'm', 't', 'h', 'd', 'p'] as const;

export const DECODABLE_STORY_PAIRS: DecodableStoryPair[] = [
  {
    id: 'sam-tam-sat',
    label: 'Foundations · s, a, m, t',
    focus: 'Short /a/ CVC words with an unseen second-read transfer check',
    teaching: {
      id: 'sam-sat',
      title: 'Sam sat',
      levelLabel: 'Foundations',
      requiredPatterns: ['s', 'a', 'm', 't', 'h', 'd'],
      previewWords: [
        { word: 'Sam', pattern: 's', note: 'Blend /s/ + /æ/ + /m/ -> Sam.' },
        { word: 'mat', pattern: 'm', note: 'Blend /m/ + /æ/ + /t/ -> mat.' },
      ],
      lines: ['Sam sat.', 'Sam had a mat.'],
      question: {
        prompt: 'Who sat?',
        choices: ['Sam', 'Tam', 'Mat'],
        answer: 'Sam',
        evidenceLineIndex: 0,
      },
    },
    transfer: {
      id: 'tam-sat',
      title: 'Tam sat',
      levelLabel: 'Foundations',
      requiredPatterns: ['s', 'a', 'm', 't', 'h', 'd', 'p'],
      previewWords: [
        { word: 'Tam', pattern: 't', note: 'Start with /t/: /t/ + /æ/ + /m/ -> Tam.' },
        { word: 'tap', pattern: 'p', note: 'Finish with /p/: /t/ + /æ/ + /p/ -> tap.' },
      ],
      lines: ['Tam sat.', 'Tam had a tap.'],
      question: {
        prompt: 'Who sat in the new story?',
        choices: ['Tam', 'Sam', 'Pat'],
        answer: 'Tam',
        evidenceLineIndex: 0,
        distractorFeedback: {
          Sam: 'Sam was in the first story. Reread line 1 of this new story to see who sat here.',
          Pat: 'Check line 1 again carefully for the name at the start of the sentence.',
        },
      },
    },
  },
  {
    id: 'beth-seth-digraphs',
    label: 'Foundations · sh & th digraphs',
    focus: 'Two-letter consonant teams previewed before an independent read',
    teaching: {
      id: 'red-ship',
      title: 'The red ship',
      levelLabel: 'Foundations',
      requiredPatterns: ['r', 'e', 'd', 'f', 'i', 'p', 'sh', 'th'],
      previewWords: [
        { word: 'ship', pattern: 'sh', note: 'Untaught digraph sh makes one smooth /ʃ/ sound.' },
        { word: 'thin', pattern: 'th', note: 'Untaught digraph th makes one /θ/ sound.' },
      ],
      lines: ['Beth had a red ship.', 'A thin fish swam by the ship.'],
      question: {
        prompt: 'What did Beth have?',
        choices: ['A red ship', 'A thin shelf'],
        answer: 'A red ship',
        evidenceLineIndex: 0,
      },
    },
    transfer: {
      id: 'seth-shed',
      title: 'Seth by the shed',
      levelLabel: 'Foundations',
      requiredPatterns: ['s', 'e', 'f', 'i', 'd', 'sh', 'th'],
      previewWords: [
        { word: 'shed', pattern: 'sh', note: 'sh + e + d -> shed.' },
        { word: 'Seth', pattern: 'th', note: 'S + e + th -> Seth.' },
      ],
      lines: ['Seth sat by the shed.', 'A fresh dish sat on the shelf.'],
      question: {
        prompt: 'Where did Seth sit?',
        choices: ['By the shed', 'On the ship'],
        answer: 'By the shed',
        evidenceLineIndex: 0,
        distractorFeedback: {
          'On the ship': 'The ship was in the earlier story. Look at line 1 of this new story.',
        },
      },
    },
  },
  {
    id: 'nora-tariq-train',
    label: 'A1–A2 · Long vowel teams',
    focus: 'Everyday narrative transfer with ai and ea vowel teams',
    teaching: {
      id: 'evening-train',
      title: 'Evening train home',
      levelLabel: 'A1',
      requiredPatterns: ['a1-core', 'ai', 'ea'],
      previewWords: [
        { word: 'train', pattern: 'ai', note: 'ai spells the long /eɪ/ sound.' },
        { word: 'seat', pattern: 'ea', note: 'ea spells the long /iː/ sound.' },
      ],
      lines: [
        'Nora checked the clock at the station gate.',
        'She found a quiet window seat on the six o\'clock train.',
        'A warm cup of tea helped her unwind before dark.',
      ],
      question: {
        prompt: 'Where did Nora sit on the train?',
        choices: ['At a quiet window seat', 'Near the station gate'],
        answer: 'At a quiet window seat',
        evidenceLineIndex: 1,
      },
    },
    transfer: {
      id: 'platform-rain',
      title: 'Rain on the platform',
      levelLabel: 'A1',
      requiredPatterns: ['a1-core', 'ai', 'ea'],
      previewWords: [
        { word: 'rain', pattern: 'ai', note: 'ai spells /eɪ/ in rain.' },
        { word: 'read', pattern: 'ea', note: 'ea spells /iː/ or /ɛ/; check context: he read two pages.' },
      ],
      lines: [
        'Light rain fell as Tariq waited on the platform.',
        'He kept his blue notebook tucked under his coat.',
        'When the train arrived, he read two quiet pages.',
      ],
      question: {
        prompt: 'How did Tariq keep his notebook dry?',
        choices: ['Tucked under his coat', 'On a window seat'],
        answer: 'Tucked under his coat',
        evidenceLineIndex: 1,
        distractorFeedback: {
          'On a window seat': 'Look at line 2 of this story to check where Tariq kept the notebook.',
        },
      },
    },
  },
];

export interface StoryGapAssessment {
  missingPatterns: string[];
  previewWords: StoryPreviewWord[];
  suggestPreviewFirst: boolean;
  recommendationLabel: string;
}

export function evaluateStoryGap(
  story: DecodableStory,
  learnedPatterns: readonly string[],
): StoryGapAssessment {
  const learned = new Set(learnedPatterns.map((p) => p.toLowerCase()));
  const missingPatterns = story.requiredPatterns.filter((pattern) => !learned.has(pattern.toLowerCase()));
  const missingSet = new Set(missingPatterns.map((p) => p.toLowerCase()));
  const flaggedPreview = story.previewWords.filter((item) => missingSet.has(item.pattern.toLowerCase()));
  const previewWords = flaggedPreview.length > 0 ? flaggedPreview : story.previewWords;
  const suggestPreviewFirst = missingPatterns.length > 0;

  return {
    missingPatterns,
    previewWords,
    suggestPreviewFirst,
    recommendationLabel: suggestPreviewFirst
      ? `Preview ${missingPatterns.join(', ')} before an independent read`
      : 'Ready for independent decoding',
  };
}

export type StoryUnderstandingMode = 'supported-understanding' | 'independent-understanding' | 'needs-reread';

export function gradeStoryUnderstanding(params: {
  story: DecodableStory;
  selectedChoice: string;
  usedSupport: boolean;
  quickReread?: boolean;
}): {
  correct: boolean;
  mode: StoryUnderstandingMode;
  suggestUnseenTransfer: boolean;
  feedback: string;
} {
  const correct = params.selectedChoice === params.story.question.answer;
  if (!correct) {
    const customFeedback = params.story.question.distractorFeedback?.[params.selectedChoice];
    return {
      correct: false,
      mode: 'needs-reread',
      suggestUnseenTransfer: false,
      feedback:
        customFeedback ??
        `Not quite — reread line ${params.story.question.evidenceLineIndex + 1} with the story still visible.`,
    };
  }

  return {
    correct: true,
    mode: params.usedSupport ? 'supported-understanding' : 'independent-understanding',
    suggestUnseenTransfer: true,
    feedback: params.usedSupport
      ? 'Supported understanding recorded — try the unseen second story next with the same patterns.'
      : 'Independent understanding recorded — try the unseen second story to confirm transfer.',
  };
}

export interface LetterSpan {
  letters: string;
  regular: boolean;
  note: string;
}

export interface ExceptionWordItem {
  id: string;
  word: string;
  band: SpellingBand;
  introSentence: string;
  transferSentence: string;
  recognitionPrompt: string;
  recognitionChoices: string[];
  spans: LetterSpan[];
  unexpectedNote: string;
  variantSpans?: Record<LanguageVariety, LetterSpan[]>;
  variantNotes?: Record<LanguageVariety, string>;
}

export const EXCEPTION_WORDS: ExceptionWordItem[] = [
  {
    id: 'exc-said',
    word: 'said',
    band: 'foundations',
    introSentence: 'Sam said hello to the helper at the gate.',
    transferSentence: 'Maya ___ thank you after the first lesson.',
    recognitionPrompt: 'Choose the word you hear in: "Sam said hello."',
    recognitionChoices: ['said', 'sed', 'sad', 'say'],
    spans: [
      { letters: 's', regular: true, note: 'Regular /s/ sound' },
      { letters: 'ai', regular: false, note: 'Unexpected group: spelled ai, pronounced short /ɛ/' },
      { letters: 'd', regular: true, note: 'Regular /d/ sound' },
    ],
    unexpectedNote: 'The outer letters s and d match their regular sounds; remember the middle ai spells /ɛ/ here.',
  },
  {
    id: 'exc-been',
    word: 'been',
    band: 'A1',
    introSentence: 'Nora has been to the library twice this week.',
    transferSentence: 'We have ___ waiting near the bright clock.',
    recognitionPrompt: 'Pick the word meaning visited or existed in: "Nora has been to the library."',
    recognitionChoices: ['been', 'bin', 'bean', 'ben'],
    spans: [
      { letters: 'b', regular: true, note: 'Regular /b/ sound' },
      { letters: 'ee', regular: false, note: 'Spelled ee, commonly pronounced short /ɪ/ in US speech' },
      { letters: 'n', regular: true, note: 'Regular /n/ sound' },
    ],
    unexpectedNote: 'b and n match their usual sounds; ee carries a shortened vowel in US pronunciation.',
    variantSpans: {
      US: [
        { letters: 'b', regular: true, note: 'Regular /b/ sound' },
        { letters: 'ee', regular: false, note: 'Unexpected in US speech: spelled ee, pronounced short /ɪ/' },
        { letters: 'n', regular: true, note: 'Regular /n/ sound' },
      ],
      UK: [
        { letters: 'b', regular: true, note: 'Regular /b/ sound' },
        { letters: 'ee', regular: true, note: 'Regular in UK speech: spelled ee and pronounced long /iː/' },
        { letters: 'n', regular: true, note: 'Regular /n/ sound' },
      ],
    },
    variantNotes: {
      US: 'US pronunciation (/bɪn/): b and n are regular, while ee is the unexpected spelling for short /ɪ/.',
      UK: 'UK pronunciation (/biːn/): b, ee, and n all follow regular long-vowel decoding.',
    },
  },
  {
    id: 'exc-was',
    word: 'was',
    band: 'foundations',
    introSentence: 'The red lamp was beside the door.',
    transferSentence: 'Tam ___ calm when the train arrived.',
    recognitionPrompt: 'Select the past-tense helper word in: "The red lamp was beside the door."',
    recognitionChoices: ['was', 'wuz', 'waz', 'saw'],
    spans: [
      { letters: 'w', regular: true, note: 'Regular /w/ sound' },
      { letters: 'a', regular: false, note: 'Unexpected /ɒ/ or /ʌ/ vowel after w' },
      { letters: 's', regular: false, note: 'Sounds like /z/ at the end of was' },
    ],
    unexpectedNote: 'Start with w, then notice a sounds rounded and the final s voices to /z/.',
  },
  {
    id: 'exc-could',
    word: 'could',
    band: 'A1',
    introSentence: 'Tariq could read two lines without any help.',
    transferSentence: 'She ___ hear the rain tapping the glass.',
    recognitionPrompt: 'Pick the modal word in: "Tariq could read two lines."',
    recognitionChoices: ['could', 'cood', 'cud', 'cold'],
    spans: [
      { letters: 'c', regular: true, note: 'Regular hard /k/ sound' },
      { letters: 'oul', regular: false, note: 'Unexpected group: oul with silent l spells /ʊ/' },
      { letters: 'd', regular: true, note: 'Regular /d/ sound' },
    ],
    unexpectedNote: 'Keep c and d steady; remember the whole oul team (with silent l) for would, could, should.',
  },
];

export function resolveExceptionSpans(item: ExceptionWordItem, variety: LanguageVariety): {
  spans: LetterSpan[];
  note: string;
} {
  return {
    spans: item.variantSpans?.[variety] ?? item.spans,
    note: item.variantNotes?.[variety] ?? item.unexpectedNote,
  };
}

export function findFirstGraphemeDifference(expected: string, actual: string): {
  position: number;
  expectedChar: string;
  actualChar: string;
  message: string;
} | null {
  const target = expected.trim().toLowerCase();
  const attempt = actual.trim().toLowerCase();
  if (target === attempt) return null;

  const limit = Math.max(target.length, attempt.length);
  for (let i = 0; i < limit; i++) {
    const expCh = target[i] ?? '∅';
    const actCh = attempt[i] ?? '∅';
    if (expCh !== actCh) {
      return {
        position: i,
        expectedChar: expCh,
        actualChar: actCh,
        message: `First difference at position ${i + 1}: expected "${expCh}", got "${actCh}".`,
      };
    }
  }
  return null;
}

export type ExceptionOutcomeLabel =
  | 'recognition-only'
  | 'written-independent'
  | 'written-supported'
  | 'written-review-queued';

export interface ExceptionAttemptEvaluation {
  recognitionPassed: boolean;
  writtenPassed: boolean;
  evidenceLabel: ExceptionOutcomeLabel;
  /** True only when recognition passed AND independent written reconstruction succeeded without reopening the model. */
  closesWrittenReview: boolean;
  /** True when reading recognition passed or stays valid while written recall needs spelling review (e.g. said -> sed). */
  queueSpellingCandidate: boolean;
  firstDifference: string | null;
}

export function evaluateExceptionWordAttempt(params: {
  item: ExceptionWordItem;
  recognitionChoice: string;
  writtenAttempt: string;
  modelRevealedBeforeAttempt: boolean;
}): ExceptionAttemptEvaluation {
  const normalizedTarget = params.item.word.toLowerCase();
  const recognitionPassed = params.recognitionChoice.trim().toLowerCase() === normalizedTarget;
  const normalizedWritten = params.writtenAttempt.trim().toLowerCase();
  const writtenPassed = normalizedWritten === normalizedTarget;
  const diff = writtenPassed ? null : findFirstGraphemeDifference(normalizedTarget, normalizedWritten);

  if (writtenPassed) {
    if (params.modelRevealedBeforeAttempt) {
      return {
        recognitionPassed,
        writtenPassed: true,
        evidenceLabel: 'written-supported',
        closesWrittenReview: false,
        queueSpellingCandidate: false,
        firstDifference: null,
      };
    }
    return {
      recognitionPassed,
      writtenPassed: true,
      evidenceLabel: 'written-independent',
      closesWrittenReview: recognitionPassed,
      queueSpellingCandidate: false,
      firstDifference: null,
    };
  }

  return {
    recognitionPassed,
    writtenPassed: false,
    evidenceLabel: recognitionPassed && !normalizedWritten ? 'recognition-only' : 'written-review-queued',
    closesWrittenReview: false,
    queueSpellingCandidate: normalizedWritten.length > 0,
    firstDifference: diff?.message ?? null,
  };
}
