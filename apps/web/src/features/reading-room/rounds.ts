import { LESSONS } from './lessons';

export const ROUND_COUNT = 3;
export type Game = 'match' | 'build';

export const GAME_BANDS = ['Foundations', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type GameBand = (typeof GAME_BANDS)[number];

interface GameItem {
  id: string;
  word: string;
  meaning: string;
  sentence: string;
  alternate?: string;
}

type Entry = [word: string, meaning: string, sentence: string, alternate?: string];
const BANK: Record<Exclude<GameBand, 'Foundations'>, Entry[]> = {
  A1: [
    ['door', 'What you open to enter a room', 'I open the door.'],
    ['coat', 'Clothing that keeps you warm outside', 'My coat feels warm.'],
    ['milk', 'A white drink from a cow', 'We drink fresh milk.'],
  ],
  A2: [
    ['ticket', 'What you show to board a train', 'She buys a ticket.'],
    ['station', 'Where passengers wait for trains', 'We reach the station.'],
    ['journey', 'Travel from one place to another', 'The journey takes hours.'],
  ],
  B1: [
    ['forecast', 'A prediction about the weather', 'The forecast sometimes changes suddenly.'],
    ['shelter', 'A place that protects people from bad weather', 'They found shelter nearby.'],
    ['route', 'The way you travel to reach a place', 'Our route crosses fields.'],
  ],
  B2: [
    [
      'evidence',
      'Information used to support a conclusion',
      'Researchers carefully examine evidence today.',
      'Researchers examine evidence carefully today.',
    ],
    ['estimate', 'An approximate calculation', 'The estimate includes transport costs.'],
    [
      'survey',
      'An organized collection of responses to questions',
      'The survey records household spending.',
    ],
  ],
  C1: [
    ['caveat', 'A qualification that limits a claim', 'One caveat concerns the sample size.'],
    [
      'ambiguity',
      'The possibility of multiple interpretations',
      'The ambiguity invites competing interpretations.',
    ],
    [
      'premise',
      'A starting assumption in an argument',
      'Their premise requires independent verification.',
    ],
  ],
  C2: [
    [
      'corollary',
      'A consequence that follows from an established result',
      'The corollary follows directly from symmetry.',
    ],
    [
      'equivocation',
      'The use of ambiguous language to avoid commitment',
      'Her equivocation obscured the central issue.',
    ],
    [
      'provenance',
      'The documented origin and history of an object',
      'Its provenance remains a matter of dispute.',
    ],
  ],
};

export function acceptsSentence(item: GameItem, answer: string) {
  const normalize = (text: string) => text.replace(/[.!?]$/, '').toLowerCase();
  return [item.sentence, item.alternate].some(
    (model) => model && normalize(model) === normalize(answer)
  );
}

export interface Round {
  lesson: GameItem;
  tiles: string[];
  options: string[];
}

function shuffle<T>(items: T[]): T[] {
  const mixed = [...items];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

export function makeRounds(band: GameBand = 'Foundations'): Round[] {
  const items: GameItem[] =
    band === 'Foundations'
      ? LESSONS
      : BANK[band].map(([word, meaning, sentence, alternate]) => ({
          id: word,
          word,
          meaning,
          sentence,
          alternate,
        }));
  return shuffle(items)
    .slice(0, ROUND_COUNT)
    .map((lesson) => {
      const distractors = shuffle(items.filter((item) => item.id !== lesson.id)).slice(0, 2);
      const tiles = shuffle(lesson.sentence.split(' '));
      if (tiles.join(' ') === lesson.sentence) tiles.push(tiles.shift()!);
      return {
        lesson,
        tiles,
        options: shuffle([lesson.word, ...distractors.map((item) => item.word)]),
      };
    });
}
