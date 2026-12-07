'use client';

import { ArrowLeft, Check, Eye, SkipForward, Volume2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel, ProgressBar } from '@/components/ui/data';
import { Input } from '@/components/ui/field';
import { speakEnglish } from './speak';
import { SPELLING_INTERVAL_DAYS, type SpellingNotebookCard, useSpellingStore } from './spelling-store';

export function NotebookReview({
  cards,
  onDone,
}: {
  cards: SpellingNotebookCard[];
  onDone: () => void;
}) {
  const gradeNotebookCard = useSpellingStore((s) => s.gradeNotebookCard);

  const [queue] = useState(cards);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [missed, setMissed] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [recalledCount, setRecalledCount] = useState(0);

  const current = queue[index];

  if (!current) {
    return (
      <Panel className="mx-auto flex max-w-xl flex-col items-center gap-5 p-8 text-center">
        <Check className="size-8 text-success" aria-hidden />
        <h2 className="font-serif text-3xl text-ink">Spelling review complete</h2>
        <p className="text-sm text-ink-muted">
          You recalled {recalledCount} of {queue.length} words independently. Intervals step through{' '}
          {SPELLING_INTERVAL_DAYS.join(', ')} days.
        </p>
        <Button onClick={onDone}>Back to Spelling Studio</Button>
      </Panel>
    );
  }

  const advance = () => {
    setIndex((i) => i + 1);
    setInput('');
    setRevealed(false);
    setMissed(false);
    setStatus(null);
    setAudioNote(null);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim().toLowerCase();
    if (!cleaned) return;
    if (current.acceptedForms.includes(cleaned)) {
      const outcome = revealed || missed ? 'repair' : 'independent';
      gradeNotebookCard(current.key, `review:${current.key}:${current.updatedAt}`, outcome);
      if (outcome === 'independent') {
        setRecalledCount((n) => n + 1);
      }
      advance();
    } else {
      setMissed(true);
      setStatus(`Not quite. Pattern cue: ${current.patternHint}`);
    }
  };

  const reveal = () => {
    setRevealed(true);
    setMissed(true);
    setStatus(`Target spelling: “${current.word}”. Type it once or skip.`);
  };

  const skip = () => {
    gradeNotebookCard(current.key, `skip:${current.key}`, 'skip');
    advance();
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onDone}>
          <ArrowLeft className="size-4" aria-hidden />
          Studio
        </Button>
        <span className="label text-primary">
          Delayed recall · {index + 1} of {queue.length}
        </span>
      </div>

      <ProgressBar value={index} max={queue.length} label="Spelling review progress" />

      <Panel className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="label">
            {current.band} · {current.variety}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setAudioNote(speakEnglish(current.word, 0.88))}
          >
            <Volume2 className="size-4" aria-hidden />
            Listen
          </Button>
        </div>
        {audioNote && <p className="text-xs text-ink-subtle">{audioNote}</p>}

        <p className="font-serif text-2xl leading-relaxed text-ink">{current.reviewPrompt}</p>

        <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="label mb-2 block">Spell from memory</span>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={revealed ? current.word : 'Type your spelling'}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <Button type="submit">
            <Check className="size-4" aria-hidden />
            Check
          </Button>
        </form>

        {status && (
          <p role="status" className="bg-surface-mid px-4 py-3 text-sm text-ink">
            {status}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={reveal} disabled={revealed}>
            <Eye className="size-4" aria-hidden />
            Reveal
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={skip}>
            <SkipForward className="size-4" aria-hidden />
            Skip (keep schedule)
          </Button>
        </div>
      </Panel>
    </div>
  );
}

