'use client';

import { ArrowRight, Check, HelpCircle, RotateCcw } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { Input } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { useDeviceBest } from './device-record';
import { focusHeading } from './focus-heading';
import {
  diffPositions,
  findShortestLadderPath,
  LADDER_PACKS,
  type LadderPack,
  validateLadderStep,
} from './game-packs';

interface LadderEntry {
  word: string;
  meaning: string;
  changedIndex: number | null;
}

function LadderBoard({
  pack,
  onDone,
}: {
  pack: LadderPack;
  onDone: (steps: number, hinted: boolean) => void;
}) {
  const [chain, setChain] = useState<LadderEntry[]>([
    { word: pack.start, meaning: pack.lexicon[pack.start] ?? '', changedIndex: null },
  ]);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);

  const current = chain[chain.length - 1]!;
  const solved = current.word === pack.goal;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (solved) return;
    const check = validateLadderStep(pack, current.word, input);
    if (!check.valid) {
      setFeedback(check.reason);
      return;
    }
    const nextChain: LadderEntry[] = [
      ...chain,
      { word: check.word, meaning: check.meaning, changedIndex: check.changedIndex },
    ];
    setChain(nextChain);
    setInput('');
    if (check.word === pack.goal) {
      setFeedback(`Reached “${pack.goal}” in ${nextChain.length - 1} steps!`);
      onDone(nextChain.length - 1, hintUsed);
    } else {
      setFeedback(`Good step: “${check.word}” — ${check.meaning}`);
    }
  };

  const undo = () => {
    if (chain.length <= 1 || solved) return;
    setChain(chain.slice(0, -1));
    setFeedback(null);
  };

  const showHint = () => {
    const shortest = findShortestLadderPath(pack, current.word, pack.goal);
    if (!shortest || shortest.length < 2) return;
    const nextWord = shortest[1]!;
    const pos = diffPositions(current.word, nextWord)[0]!;
    setHintUsed(true);
    setFeedback(
      `Hint: try changing letter ${pos + 1} (“${current.word[pos]}”) — one valid next word is “${nextWord}”.`,
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="label text-primary">{pack.band}</span>
          <h3 ref={focusHeading} tabIndex={-1} className="font-serif text-2xl text-ink">
            Transform <span className="text-primary">{pack.start}</span> into{' '}
            <span className="text-primary">{pack.goal}</span>
          </h3>
        </div>
        <span className="label">Steps: {chain.length - 1}</span>
      </div>

      <p className="text-sm text-ink-muted">
        Change exactly one letter per step using real words in this pack. Any valid route works.
      </p>

      <ol className="flex flex-wrap items-center gap-2" aria-label="Word ladder chain">
        {chain.map((entry, idx) => (
          <li key={`${entry.word}-${idx}`} className="flex items-center gap-2">
            <span className="bg-surface-mid px-3 py-2 font-serif text-xl tracking-wide text-ink">
              {entry.word.split('').map((ch, cIdx) => (
                <span key={cIdx} className={cn(entry.changedIndex === cIdx && 'font-bold text-primary underline')}>
                  {ch}
                </span>
              ))}
            </span>
            {idx < chain.length - 1 && <ArrowRight className="size-4 text-ink-subtle" aria-hidden />}
          </li>
        ))}
      </ol>

      <p className="text-xs text-ink-muted">
        Current word <strong className="text-ink">{current.word}</strong>: {current.meaning}
      </p>

      {!solved && (
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="label mb-2 block">Next {pack.start.length}-letter word</span>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`One letter different from ${current.word}`}
              autoComplete="off"
              spellCheck={false}
              className="font-serif text-xl"
            />
          </label>
          <Button type="submit">
            <Check className="size-4" aria-hidden />
            Step
          </Button>
        </form>
      )}

      {feedback && (
        <p role="status" className="bg-surface-mid px-4 py-3 text-sm text-ink">
          {feedback}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        {!solved && (
          <>
            <Button type="button" variant="ghost" size="sm" onClick={undo} disabled={chain.length <= 1}>
              <RotateCcw className="size-4" aria-hidden />
              Undo
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={showHint}>
              <HelpCircle className="size-4" aria-hidden />
              Hint
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export function WordLadderGame({ onExit }: { onExit: () => void }) {
  const [packIndex, setPackIndex] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [solvedPackIds, setSolvedPackIds] = useState<string[]>([]);
  const { best, record } = useDeviceBest('game:ladder', LADDER_PACKS.length);

  const pack = LADDER_PACKS[packIndex]!;

  return (
    <Panel className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Word ladder · {best >= 0 ? `Personal best ${best} of ${LADDER_PACKS.length}` : 'Untimed'}</span>
        <div className="flex flex-wrap gap-2">
          {LADDER_PACKS.map((p, idx) => (
            <Button
              key={p.id}
              size="sm"
              variant={idx === packIndex ? 'primary' : 'secondary'}
              onClick={() => {
                setPackIndex(idx);
                setRunKey((k) => k + 1);
              }}
            >
              {p.title}
            </Button>
          ))}
        </div>
      </div>

      <LadderBoard
        key={`${pack.id}-${runKey}`}
        pack={pack}
        onDone={(_steps, hinted) => {
          if (!hinted && !solvedPackIds.includes(pack.id)) {
            const nextIds = [...solvedPackIds, pack.id];
            setSolvedPackIds(nextIds);
            record(nextIds.length);
          }
        }}
      />

      <div className="flex flex-wrap gap-3 border-t border-surface-high pt-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setRunKey((k) => k + 1)}
        >
          Restart ladder
        </Button>
        <Button variant="ghost" size="sm" onClick={onExit}>
          Choose a game
        </Button>
      </div>
    </Panel>
  );
}

