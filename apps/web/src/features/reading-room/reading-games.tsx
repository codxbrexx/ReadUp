'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/data';
import { Skeleton } from '@/components/ui/feedback';
import { useDeviceBest } from './device-record';
import { focusHeading } from './focus-heading';
import { ADVENTURE_STORIES, DETECTIVE_CASES, LADDER_PACKS } from './game-packs';
import {
  acceptsSentence,
  GAME_BANDS,
  makeRounds,
  ROUND_COUNT,
  type GameBand,
  type Game,
  type Round,
} from './rounds';

const BranchingStoryGame = dynamic(() => import('./branching-story-game').then((m) => m.BranchingStoryGame), {
  loading: () => <Skeleton className="h-80" />,
});
const StoryDetectiveGame = dynamic(() => import('./story-detective-game').then((m) => m.StoryDetectiveGame), {
  loading: () => <Skeleton className="h-80" />,
});
const WordLadderGame = dynamic(() => import('./word-ladder-game').then((m) => m.WordLadderGame), {
  loading: () => <Skeleton className="h-80" />,
});

const TITLES = { match: 'Word match', build: 'Sentence builder' };
const DIRECTIONS = {
  match: 'Read a clue and pick the word that means the same thing.',
  build: 'Put the tiles in order to make a sentence. You can undo your last word.',
};

function bestKey(game: Game, band: GameBand) {
  return band === 'Foundations' ? `game:${game}` : `game:${game}:${band}`;
}

function GameChoice({ game, band, start }: { game: Game; band: GameBand; start: () => void }) {
  const { best } = useDeviceBest(bestKey(game, band), ROUND_COUNT);
  return (
    <Panel className="flex flex-col items-start gap-4">
      <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">{TITLES[game]}</h2>
      <p className="flex-1 text-ink-muted">{DIRECTIONS[game]}</p>
      {best >= 0 && (
        <p>
          Personal best {best} of {ROUND_COUNT}
        </p>
      )}
      <Button onClick={start}>Play {TITLES[game]}</Button>
    </Panel>
  );
}

function PlayRound({
  game,
  round,
  last,
  advance,
}: {
  game: Game;
  round: Round;
  last: boolean;
  advance: (points: number) => void;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const [missed, setMissed] = useState(false);
  const [feedback, setFeedback] = useState<'wrong' | 'correct' | null>(null);
  const solved = feedback === 'correct';
  const sentence = picked.map((index) => round.tiles[index]).join(' ');
  function check(correct: boolean) {
    if (!correct) setMissed(true);
    setFeedback(correct ? 'correct' : 'wrong');
  }
  return (
    <>
      {game === 'match' ? (
        <>
          <h3 ref={focusHeading} tabIndex={-1} className="font-serif text-2xl">
            {round.lesson.meaning}
          </h3>
          <div className="flex flex-wrap gap-3">
            {round.options.map((word) => (
              <Button
                variant="secondary"
                key={word}
                disabled={solved}
                onClick={() => check(word === round.lesson.word)}
              >
                {word}
              </Button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h3 ref={focusHeading} tabIndex={-1} className="font-serif text-2xl">
            Build a sentence about the {round.lesson.word}.
          </h3>
          <p className="min-h-16 bg-surface-mid p-4 text-xl" aria-live="polite">
            {sentence || 'Choose your first word.'}
          </p>
          <div className="flex flex-wrap gap-2">
            {round.tiles.map((tile, index) => (
              <Button
                variant="secondary"
                key={index}
                disabled={solved || picked.includes(index)}
                onClick={() => {
                  setPicked([...picked, index]);
                  setFeedback(null);
                }}
              >
                {tile}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              disabled={solved || !picked.length}
              onClick={() => {
                setPicked(picked.slice(0, -1));
                setFeedback(null);
              }}
            >
              Undo last word
            </Button>
            <Button
              disabled={solved || picked.length !== round.tiles.length}
              onClick={() => check(acceptsSentence(round.lesson, sentence))}
            >
              Check sentence
            </Button>
          </div>
        </>
      )}
      <p role="status" className="text-primary">
        {solved && `That's right. ${round.lesson.sentence}`}
        {feedback === 'wrong' &&
          (game === 'match'
            ? `Try again. Look for a word beginning with “${round.lesson.word[0]}”.`
            : `Try again. Read the model: ${round.lesson.sentence} Undo words to change their order.`)}
      </p>
      {solved && (
        <Button onClick={() => advance(missed ? 0 : 1)}>
          {last ? 'Finish game' : 'Next round'}
        </Button>
      )}
    </>
  );
}

interface Run {
  band: GameBand;
  game: Game;
  rounds: Round[];
}

function GameRun({ run, replay }: { run: Run; replay: () => void }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const { best, record } = useDeviceBest(bestKey(run.game, run.band), ROUND_COUNT);
  if (index === run.rounds.length)
    return (
      <Panel className="max-w-3xl space-y-4">
        <h2 ref={focusHeading} tabIndex={-1} className="font-serif text-3xl">
          Game complete
        </h2>
        <p>
          {score} of {ROUND_COUNT} correct on the first try.
        </p>
        <p>
          Personal best {best} of {ROUND_COUNT}
        </p>
        <Button onClick={replay}>Play again</Button>
      </Panel>
    );
  return (
    <Panel className="max-w-3xl space-y-5">
      <h2 className="label">
        {TITLES[run.game]} · Round {index + 1} of {run.rounds.length}
      </h2>
      <PlayRound
        key={index}
        game={run.game}
        round={run.rounds[index]}
        last={index + 1 === run.rounds.length}
        advance={(points) => {
          const total = score + points;
          if (index + 1 === run.rounds.length) record(total);
          setScore(total);
          setIndex(index + 1);
        }}
      />
    </Panel>
  );
}

type ActiveMode =
  | { kind: 'round'; run: Run }
  | { kind: 'ladder' }
  | { kind: 'detective' }
  | { kind: 'adventure' }
  | null;

export function ReadingGames() {
  const [active, setActive] = useState<ActiveMode>(null);
  const [band, setBand] = useState<GameBand>('Foundations');
  const [attempt, setAttempt] = useState(0);
  const ladderBest = useDeviceBest('game:ladder', LADDER_PACKS.length);
  const detectiveBest = useDeviceBest('game:detective', DETECTIVE_CASES.length);

  function start(game: Game) {
    setActive({ kind: 'round', run: { game, band, rounds: makeRounds(band) } });
    setAttempt(attempt + 1);
  }
  return (
    <>
      <PageHeader
        title="Reading games"
        description="Untimed word, sentence, spelling, detective, and branching story games. Play at your own pace."
      />
      {active?.kind === 'round' ? (
        <>
          <GameRun key={attempt} run={active.run} replay={() => start(active.run.game)} />
          <Button variant="ghost" onClick={() => setActive(null)}>
            Choose a game
          </Button>
        </>
      ) : active?.kind === 'ladder' ? (
        <WordLadderGame onExit={() => setActive(null)} />
      ) : active?.kind === 'detective' ? (
        <StoryDetectiveGame onExit={() => setActive(null)} />
      ) : active?.kind === 'adventure' ? (
        <BranchingStoryGame onExit={() => setActive(null)} />
      ) : (
        <>
          <label className="mb-6 inline-flex flex-wrap items-center gap-3 text-sm font-medium text-ink">
            <span>Word match and sentence builder level</span>
            <select
              value={band}
              onChange={(e) => setBand(e.target.value as GameBand)}
              className="rounded-lg border border-outline bg-surface-low px-3 py-1.5 text-sm font-medium text-ink shadow-2xs focus:border-primary focus:outline-none"
            >
              {GAME_BANDS.map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
          </label>
          <div className="grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <GameChoice band={band} game="match" start={() => start('match')} />
            <GameChoice band={band} game="build" start={() => start('build')} />

            <Panel className="flex flex-col items-start gap-4">
              <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">Word ladder</h2>
              <p className="flex-1 text-ink-muted">
                Transform a start word into a goal word one letter at a time along any valid path.
              </p>
              {ladderBest.best >= 0 && (
                <p>
                  Personal best {ladderBest.best} of {LADDER_PACKS.length}
                </p>
              )}
              <Button onClick={() => setActive({ kind: 'ladder' })}>Play Word ladder</Button>
            </Panel>

            <Panel className="flex flex-col items-start gap-4">
              <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">Story detective</h2>
              <p className="flex-1 text-ink-muted">
                Solve short reading mysteries by pinning the exact sentence(s) that prove your
                answer.
              </p>
              {detectiveBest.best >= 0 && (
                <p>
                  Cases solved {detectiveBest.best} of {DETECTIVE_CASES.length}
                </p>
              )}
              <Button onClick={() => setActive({ kind: 'detective' })}>Play Story detective</Button>
            </Panel>

            <Panel className="flex flex-col items-start gap-4">
              <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">Reading adventures</h2>
              <p className="flex-1 text-ink-muted">
                Choose your own path across {ADVENTURE_STORIES.length} branching stories and rewind
                to explore endings.
              </p>
              <Button onClick={() => setActive({ kind: 'adventure' })}>
                Play Reading adventures
              </Button>
            </Panel>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/learn" variant="ghost">
              Learn the words first
            </ButtonLink>
            <ButtonLink href="/spelling" variant="ghost">
              Open Spelling Studio
            </ButtonLink>
          </div>
        </>
      )}
    </>
  );
}
