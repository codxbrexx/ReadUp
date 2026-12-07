import type { LevelSlug } from '@readup/reading-engine';
import type { SpellingBand } from '@/features/spelling/spelling-data';

export type AtlasBand = SpellingBand; // 'foundations' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export interface BandSample {
  band: AtlasBand;
  label: string;
  libraryLevel: LevelSlug;
  readingTitle: string;
  readingPrompt: string;
  readingQuestion: string;
  readingOptions: string[];
  readingCorrectIndex: number;
  readingExplanation: string;
  spellingFocus: string;
  spellingPrompt: string;
  spellingAnswer: string;
  spellingExplanation: string;
  destinationHref: string;
}

export const BAND_ATLAS: BandSample[] = [
  {
    band: 'foundations',
    label: 'Foundations',
    libraryLevel: 'starter',
    readingTitle: 'Print & sign recognition',
    readingPrompt: 'BUS STOP — The bus is red. It stops at the park.',
    readingQuestion: 'Where does the red bus stop?',
    readingOptions: ['At the park', 'At the river', 'At the school'],
    readingCorrectIndex: 0,
    readingExplanation: 'The second sentence states directly: “It stops at the park.”',
    spellingFocus: 'Three-sound CVC words & digraphs (sh, ch, th)',
    spellingPrompt: 'Build the word for a large boat: sh + i + p',
    spellingAnswer: 'ship',
    spellingExplanation: 'The digraph sh represents one /sh/ sound even though it uses two letters.',
    destinationHref: '/learn',
  },
  {
    band: 'A1',
    label: 'A1 · Starter',
    libraryLevel: 'starter',
    readingTitle: 'Library notice',
    readingPrompt: 'The old bridge is shut on Monday. The town library is open from 9:00 to 5:00.',
    readingQuestion: 'What stays open on Monday?',
    readingOptions: ['The old bridge', 'The town library', 'Neither one'],
    readingCorrectIndex: 1,
    readingExplanation: 'The second sentence states explicitly that “The town library is open from 9:00 to 5:00.”',
    spellingFocus: 'Short vowels and everyday c/k patterns',
    spellingPrompt: 'I drank warm tea from a ceramic ___.',
    spellingAnswer: 'cup',
    spellingExplanation: 'Before u, use the letter c for the hard /k/ sound.',
    destinationHref: '/library?level=starter',
  },
  {
    band: 'A2',
    label: 'A2 · Basic',
    libraryLevel: 'basic',
    readingTitle: 'Detour travel notice',
    readingPrompt:
      'On Monday, walk across at Park Footbridge instead of Oak Bridge. To reach the library by bus, take Route 4 along River Road.',
    readingQuestion: 'Which road does the bus use on Monday?',
    readingOptions: ['Oak Bridge', 'Park Footbridge', 'River Road'],
    readingCorrectIndex: 2,
    readingExplanation: 'The notice instructs bus riders to “take Route 4 along River Road.”',
    spellingFocus: 'Silent-e drop vs consonant doubling before -ing',
    spellingPrompt: 'She is ___ (ride) her bicycle along the river path.',
    spellingAnswer: 'riding',
    spellingExplanation: 'Drop the silent e on ride before adding -ing: riding.',
    destinationHref: '/library?level=basic',
  },
  {
    band: 'B1',
    label: 'B1 · Intermediate',
    libraryLevel: 'intermediate',
    readingTitle: 'First-person commute diary',
    readingPrompt:
      'Because Oak Bridge closed at 7:00 AM, the River Road detour added twelve minutes to my morning bus ride. I left home early so I still reached the library before my study group met.',
    readingQuestion: 'Why did the writer leave home earlier than usual?',
    readingOptions: [
      'The library opened earlier on Monday',
      'The River Road detour added twelve minutes to the trip',
      'The study group moved to a different town',
    ],
    readingCorrectIndex: 1,
    readingExplanation: 'The writer explains that the detour added twelve minutes, so leaving early kept them on time.',
    spellingFocus: 'Changing -y to -ied vs keeping -y',
    spellingPrompt: 'He ___ (carry) two boxes of books upstairs.',
    spellingAnswer: 'carried',
    spellingExplanation: 'After a consonant (r), change y to i before adding -ed.',
    destinationHref: '/library?level=intermediate',
  },
  {
    band: 'B2',
    label: 'B2 · Upper-Intermediate',
    libraryLevel: 'intermediate',
    readingTitle: 'Comparing two local accounts',
    readingPrompt:
      'Transit Notice: “Route 4 will use River Road for five days while Oak Bridge cables are inspected; library stops remain active.” Local Paper: “Morning riders reported 15-minute delays on River Road, though attendance at the central library held steady.”',
    readingQuestion: 'What do both sources agree happened?',
    readingOptions: [
      'The central library closed during inspection',
      'Bus service shifted to River Road while the library remained accessible',
      'Delays lasted less than two minutes',
    ],
    readingCorrectIndex: 1,
    readingExplanation: 'Both the transit notice and newspaper confirm Route 4 shifted to River Road and library access continued.',
    spellingFocus: 'Unstressed syllables & US/UK variety consistency',
    spellingPrompt: 'We will ___ finish the reading report before Friday.',
    spellingAnswer: 'definitely',
    spellingExplanation: 'Built from finite + de- + -ly (always -ite-, never -ate-).',
    destinationHref: '/library?level=intermediate',
  },
  {
    band: 'C1',
    label: 'C1 · Advanced',
    libraryLevel: 'advanced',
    readingTitle: 'Planning memo with passenger counts',
    readingPrompt:
      'During the five-day River Road reroute, recorded boardings on Route 4 fell from 1,420 to 1,260 per day. Meanwhile, central library foot traffic rose 4%. Because heavy rain occurred on three of the five reroute days, the counts alone do not isolate how much of the dip came from the detour versus weather.',
    readingQuestion: 'Do the passenger counts prove the detour caused the entire 160-rider drop?',
    readingOptions: [
      'Yes, because library attendance rose at the same time',
      'No, because heavy rain on three days is a confounding factor',
      'Yes, because 1,260 is lower than 1,420',
    ],
    readingCorrectIndex: 1,
    readingExplanation: 'The memo explicitly notes rain on three reroute days as a competing explanation.',
    spellingFocus: 'Assimilated prefixes & double consonants',
    spellingPrompt: 'The seminar room can ___ up to forty participants.',
    spellingAnswer: 'accommodate',
    spellingExplanation: 'Prefix ad- assimilates before c and keeps the root’s double m: ac-com-mo-date.',
    destinationHref: '/library?level=advanced',
  },
  {
    band: 'C2',
    label: 'C2 · Mastery',
    libraryLevel: 'advanced',
    readingTitle: 'Competing interpretations of transit data',
    readingPrompt:
      'Council Brief: “The modest 11% boarding dip during the River Road detour demonstrates resilience and justifies scheduling maintenance on weekdays.” Resident Coalition: “Weekday closures disproportionately delay shift workers on the eastern corridor, and a five-day sample during school holidays understates normal peak demand.”',
    readingQuestion: 'Which criticism best challenges the Council Brief’s conclusion?',
    readingOptions: [
      'The brief cites a five-day holiday sample that may understate normal weekday demand',
      'The library stayed open throughout the maintenance window',
      'Route 4 buses normally serve the eastern corridor',
    ],
    readingCorrectIndex: 0,
    readingExplanation: 'The coalition identifies sampling bias (school holiday week) and distributional impact on shift workers.',
    spellingFocus: 'Editorial house style & accepted regional forms',
    spellingPrompt: 'The revised guidelines will ___ the earlier edition.',
    spellingAnswer: 'supersede',
    spellingExplanation: 'Supersede is spelled with -sede (not -cede).',
    destinationHref: '/library?level=advanced',
  },
];

export type SectionAnchorId = 'closure' | 'route' | 'evidence';

export interface ParallelSection {
  anchorId: SectionAnchorId;
  heading: string;
  body: string;
}

export interface ParallelVersion {
  band: AtlasBand;
  title: string;
  sections: ParallelSection[];
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const PARALLEL_TOPIC_TITLE = 'Monday Bridge Closure & River Road Detour';
export const PARALLEL_SHARED_FACTS = [
  'Oak Bridge closes on Monday.',
  'Route 4 buses take River Road.',
  'The town library stays open.',
];

export const PARALLEL_VERSIONS: ParallelVersion[] = [
  {
    band: 'foundations',
    title: 'Bridge Sign',
    sections: [
      { anchorId: 'closure', heading: 'Sign at the Bridge', body: 'OAK BRIDGE CLOSED MONDAY.' },
      { anchorId: 'route', heading: 'Bus Sign', body: 'Bus goes on River Road. Library is open.' },
    ],
    question: 'Which road does the bus take?',
    options: ['River Road', 'Oak Street'],
    correctIndex: 0,
    explanation: 'The bus sign says: “Bus goes on River Road.”',
  },
  {
    band: 'A1',
    title: 'Town Notice',
    sections: [
      { anchorId: 'closure', heading: 'Closure Notice', body: 'Oak Bridge is shut on Monday morning for paint and repair.' },
      { anchorId: 'route', heading: 'Getting to the Library', body: 'Take the bus on River Road. The library is open all day.' },
    ],
    question: 'Why is Oak Bridge shut on Monday?',
    options: ['For paint and repair', 'Because of a festival'],
    correctIndex: 0,
    explanation: 'The first section says the bridge is shut “for paint and repair.”',
  },
  {
    band: 'A2',
    title: 'Commuter Travel Alert',
    sections: [
      {
        anchorId: 'closure',
        heading: 'Bridge Closure',
        body: 'Starting Monday at 7:00 AM, Oak Bridge will close to cars and buses for five days.',
      },
      {
        anchorId: 'route',
        heading: 'Bus Detour & Library Access',
        body: 'Route 4 buses will cross the river via River Road instead. Walkers can still use Park Footbridge, and the town library remains open on its regular schedule.',
      },
    ],
    question: 'Who can still cross near the park while cars are blocked?',
    options: ['Walkers using Park Footbridge', 'Heavy delivery trucks'],
    correctIndex: 0,
    explanation: 'The detour section notes that “Walkers can still use Park Footbridge.”',
  },
  {
    band: 'B1',
    title: 'Morning Detour Diary',
    sections: [
      {
        anchorId: 'closure',
        heading: 'Unexpected Barrier',
        body: 'When I reached Oak Bridge on Monday, orange barriers blocked the road for structural checks.',
      },
      {
        anchorId: 'route',
        heading: 'Twelve Extra Minutes',
        body: 'Our Route 4 bus swung east onto River Road. Traffic moved slowly past the boathouse, adding twelve minutes to the ride, yet the central library doors were open right on time.',
      },
    ],
    question: 'How much time did the River Road detour add to the writer’s bus ride?',
    options: ['Five minutes', 'Twelve minutes', 'Thirty minutes'],
    correctIndex: 1,
    explanation: 'Section 2 notes that swinging onto River Road added twelve minutes to the ride.',
  },
  {
    band: 'B2',
    title: 'Transit Report & Local Reaction',
    sections: [
      {
        anchorId: 'closure',
        heading: 'Inspection Schedule',
        body: 'City engineers closed Oak Bridge on Monday to inspect its suspension cables, citing preventive safety rules.',
      },
      {
        anchorId: 'route',
        heading: 'Rerouted Bus Service',
        body: 'Route 4 shifted to River Road, preserving direct service to the library district despite 15-minute peak delays.',
      },
      {
        anchorId: 'evidence',
        heading: 'Shared Observation',
        body: 'Both the transit bulletin and commuter interviews confirm that library foot traffic stayed steady throughout the week.',
      },
    ],
    question: 'Why did engineers close Oak Bridge on Monday?',
    options: [
      'To inspect suspension cables for preventive safety',
      'To widen River Road',
      'To renovate the central library',
    ],
    correctIndex: 0,
    explanation: 'Section 1 states the closure was for preventive safety inspection of suspension cables.',
  },
  {
    band: 'C1',
    title: 'Transit Planning Memo',
    sections: [
      {
        anchorId: 'closure',
        heading: 'Operational Context',
        body: 'Following Monday’s planned closure of Oak Bridge, Route 4 operated exclusively along the River Road corridor from Monday through Friday.',
      },
      {
        anchorId: 'route',
        heading: 'Corridor Throughput',
        body: 'Signal timing adjustments kept central library stops operational, though average trip duration increased by 14 minutes during morning peak hours.',
      },
      {
        anchorId: 'evidence',
        heading: 'Ridership Counts & Limits',
        body: 'Daily boardings dipped from 1,420 to 1,260, while library visits rose 4%. Because heavy rain fell on three of the five reroute days, ridership figures alone cannot separate detour friction from weather.',
      },
    ],
    question: 'What limitation does the memo identify in the 1,420 → 1,260 boarding comparison?',
    options: [
      'Heavy rain on three days makes it impossible to isolate detour friction from weather',
      'Library visits were not counted',
      'The bridge stayed open on Wednesday',
    ],
    correctIndex: 0,
    explanation: 'The evidence section highlights heavy rain as a confounding variable.',
  },
  {
    band: 'C2',
    label_unused: undefined,
    title: 'Competing Policy Briefs',
    sections: [
      {
        anchorId: 'closure',
        heading: 'Maintenance Governance',
        body: 'When Oak Bridge closed on Monday, municipal planners framed the five-day intervention as a low-disruption model for future weekday works.',
      },
      {
        anchorId: 'route',
        heading: 'Distributional Impact on River Road',
        body: 'Rerouting Route 4 onto River Road preserved access to the central library, yet concentrated delays along eastbound shift-work corridors.',
      },
      {
        anchorId: 'evidence',
        heading: 'Sampling Caveats & Counterreading',
        body: 'Critics note that the 11% drop in boardings was measured during a school-holiday week, leaving open whether regular-term peak demand would tolerate a similar weekday closure.',
      },
    ],
    question: 'Why do critics question generalizing from the 11% boarding dip?',
    options: [
      'Data came from a school-holiday week that may understate normal peak demand',
      'The central library closed during the detour',
      'Route 4 bypassed River Road',
    ],
    correctIndex: 0,
    explanation: 'Section 3 explains that measuring during a school-holiday week may understate regular-term demand.',
  } as ParallelVersion,
];

export interface SamplerQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export const READING_SAMPLER_BLOCKS: Record<'starter' | 'intermediate' | 'advanced', SamplerQuestion[]> = {
  starter: [
    {
      id: 'rs-1',
      prompt: '“The bakery opens at seven. Fresh loaves are ready at eight.” When can you buy fresh loaves?',
      options: ['At six', 'At seven', 'At eight'],
      correctIndex: 2,
    },
    {
      id: 'rs-2',
      prompt: '“Sara put her umbrella by the door because it was raining.” Why did Sara bring an umbrella?',
      options: ['It was sunny', 'It was raining', 'She was moving house'],
      correctIndex: 1,
    },
    {
      id: 'rs-3',
      prompt: '“Take the River Road bus to reach the library.” Which bus stop serves the library?',
      options: ['River Road', 'Hilltop Market', 'North Pier'],
      correctIndex: 0,
    },
  ],
  intermediate: [
    {
      id: 'ri-1',
      prompt: '“Although the detour added twelve minutes, leaving earlier kept Mira on schedule.” What helped Mira arrive on time?',
      options: ['Taking a taxi', 'Leaving earlier', 'Skipping the detour'],
      correctIndex: 1,
    },
    {
      id: 'ri-2',
      prompt: '“Healthy soil acts like a sponge during heavy rain, letting water sink underground.” What does healthy soil prevent?',
      options: ['Water sinking underground', 'Surface runoff and flooding', 'Roots growing'],
      correctIndex: 1,
    },
    {
      id: 'ri-3',
      prompt: '“Mercator’s 1569 map helped sailors steer straight compass bearings, even though it enlarged lands near the poles.” What trade-off did Mercator make?',
      options: ['Constant compass lines at the cost of distorted polar sizes', 'Accurate polar sizes with no compass lines', 'No oceans shown'],
      correctIndex: 0,
    },
  ],
  advanced: [
    {
      id: 'ra-1',
      prompt: '“Fluency with a familiar page creates an illusion of competence, whereas active retrieval forces reconstruction.” What mistake does re-reading cause?',
      options: ['Mistaking easy recognition for genuine mastery', 'Forgetting how to read quickly', 'Reducing slow-wave sleep'],
      correctIndex: 0,
    },
    {
      id: 'ra-2',
      prompt: '“Heavy rain fell on three of the five reroute days, so boarding counts alone cannot isolate detour friction.” What does this show?',
      options: ['Rain is a confounding factor in the ridership count', 'The detour increased ridership', 'No buses ran during rain'],
      correctIndex: 0,
    },
    {
      id: 'ra-3',
      prompt: '“Because the survey sampled a school-holiday week, normal weekday congestion may exceed the reported 11% dip.” What is the author’s caveat?',
      options: ['The holiday sample may understate typical demand', 'The survey lasted too many months', 'Schools were open all week'],
      correctIndex: 0,
    },
  ],
};

export interface SamplerOutcome {
  correctCount: number;
  total: number;
  suggestedLevel: LevelSlug;
  suggestedLabel: string;
  limitedEvidence: boolean;
  message: string;
}

/**
 * Evaluates a 3-item optional placement block per Feature 1.2 without overriding learner choice automatically.
 */
export function evaluateReadingSampler(
  block: 'starter' | 'intermediate' | 'advanced',
  answers: Array<number | undefined>,
): SamplerOutcome {
  const questions = READING_SAMPLER_BLOCKS[block];
  const answeredCount = answers.filter((a) => a !== undefined).length;
  const correctCount = questions.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
    0,
  );

  if (answeredCount < questions.length) {
    return {
      correctCount,
      total: questions.length,
      suggestedLevel: block === 'starter' ? 'starter' : block === 'intermediate' ? 'intermediate' : 'advanced',
      suggestedLabel: block === 'starter' ? 'Starter (A1)' : block === 'intermediate' ? 'Intermediate (B1–B2)' : 'Advanced (C1–C2)',
      limitedEvidence: true,
      message: `Limited evidence (${answeredCount} of ${questions.length} answered). Keep your current level or choose any shelf manually.`,
    };
  }

  if (correctCount === 3) {
    if (block === 'starter') {
      return {
        correctCount,
        total: 3,
        suggestedLevel: 'basic',
        suggestedLabel: 'Basic (A2)',
        limitedEvidence: false,
        message: '3 of 3 correct on Starter! You are ready to try Basic (A2) or sample Intermediate.',
      };
    }
    if (block === 'intermediate') {
      return {
        correctCount,
        total: 3,
        suggestedLevel: 'advanced',
        suggestedLabel: 'Advanced (C1–C2)',
        limitedEvidence: false,
        message: '3 of 3 correct on Intermediate! You can step up to Advanced (C1–C2) or confirm Intermediate.',
      };
    }
    return {
      correctCount,
      total: 3,
      suggestedLevel: 'advanced',
      suggestedLabel: 'Advanced (C1–C2)',
      limitedEvidence: false,
      message: '3 of 3 correct on Advanced! Advanced (C1–C2) fits your reading comprehension.',
    };
  }

  if (correctCount === 2) {
    const level: LevelSlug = block === 'starter' ? 'starter' : block === 'intermediate' ? 'intermediate' : 'advanced';
    const label = block === 'starter' ? 'Starter (A1)' : block === 'intermediate' ? 'Intermediate (B1–B2)' : 'Advanced (C1–C2)';
    return {
      correctCount,
      total: 3,
      suggestedLevel: level,
      suggestedLabel: label,
      limitedEvidence: false,
      message: `2 of 3 correct on ${label}. This band is a comfortable starting point.`,
    };
  }

  if (block === 'advanced') {
    return {
      correctCount,
      total: 3,
      suggestedLevel: 'intermediate',
      suggestedLabel: 'Intermediate (B1–B2)',
      limitedEvidence: false,
      message: `${correctCount} of 3 on Advanced. Try Intermediate (B1–B2) for steadier comprehension.`,
    };
  }
  if (block === 'intermediate') {
    return {
      correctCount,
      total: 3,
      suggestedLevel: 'basic',
      suggestedLabel: 'Basic (A2)',
      limitedEvidence: false,
      message: `${correctCount} of 3 on Intermediate. Basic (A2) is a great starting shelf.`,
    };
  }
  return {
    correctCount,
    total: 3,
    suggestedLevel: 'starter',
    suggestedLabel: 'Starter (A1) or First Lessons',
    limitedEvidence: false,
    message: `${correctCount} of 3 on Starter. Start with First reading lessons (/learn) or Starter passages.`,
  };
}

