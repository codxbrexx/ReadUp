import { LESSONS, type Lesson } from './lessons';

export const ROUND_COUNT = 3;
export type Game = 'match' | 'build';

export interface Round {
  lesson: Lesson;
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

export function makeRounds(): Round[] {
  return shuffle(LESSONS)
    .slice(0, ROUND_COUNT)
    .map((lesson) => {
      const distractors = shuffle(LESSONS.filter((item) => item.id !== lesson.id)).slice(0, 2);
      const tiles = shuffle(lesson.sentence.split(' '));
      if (tiles.join(' ') === lesson.sentence) tiles.push(tiles.shift()!);
      return {
        lesson,
        tiles,
        options: shuffle([lesson.word, ...distractors.map((item) => item.word)]),
      };
    });
}
