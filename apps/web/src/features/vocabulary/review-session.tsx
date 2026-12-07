'use client';

import { MAX_BOX } from '@readup/reading-engine';
import type { SavedWord } from '@readup/types';
import { useMutation } from '@tanstack/react-query';
import { Check, RotateCcw } from 'lucide-react';
import { useEffect, useEffectEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Kbd, ProgressBar } from '@/components/ui/data';
import { api } from '@/lib/api';
import { errorMessage } from '@/lib/api-client';

/** One round of Leitner review over the words that were due when the round started. */
export function ReviewSession({ words, onDone }: { words: SavedWord[]; onDone: () => void }) {
  const [queue] = useState(words);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [known, setKnown] = useState(0);
  const current = queue[index];

  const review = useMutation({
    mutationFn: ({ id, correct }: { id: string; correct: boolean }) => api.reviewWord(id, correct),
    onSuccess: (_, { correct }) => {
      if (correct) setKnown((k) => k + 1);
      setRevealed(false);
      setIndex((i) => i + 1);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const answer = (correct: boolean) => {
    if (current && revealed && !review.isPending) review.mutate({ id: current.id, correct });
  };

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.target instanceof HTMLButtonElement || event.metaKey || event.ctrlKey) return;
    if (!revealed && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      setRevealed(true);
    } else if (revealed && event.key === '1') {
      answer(false);
    } else if (revealed && event.key === '2') {
      answer(true);
    }
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  if (!current) {
    return (
      <section className="mx-auto flex max-w-xl flex-col items-center gap-6 bg-surface-low p-10 text-center" aria-live="polite">
        <Check className="size-8 text-success" aria-hidden />
        <h2 className="font-serif text-4xl text-ink">Round complete</h2>
        <p className="text-sm text-ink-muted">
          You knew {known} of {queue.length}. Words you knew come back later; the others return tomorrow.
        </p>
        <Button onClick={onDone}>Back to vocabulary</Button>
      </section>
    );
  }

  return (
    <section aria-labelledby="review-word" className="mx-auto flex max-w-2xl flex-col gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="label text-primary">Review</span>
          <span className="label">
            {index + 1} of {queue.length}
          </span>
        </div>
        <ProgressBar value={index} max={queue.length} label="Review progress" />
      </div>

      <div className="ambient-glow flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl bg-surface-low p-10 text-center">
        <span className="label">
          {current.partOfSpeech} · box {current.box} of {MAX_BOX}
        </span>
        <h2 id="review-word" className="font-serif text-5xl text-ink">
          {current.word}
        </h2>
        {revealed ? (
          <div className="flex flex-col gap-3" aria-live="polite">
            <p className="text-lg leading-relaxed text-ink">{current.meaning}</p>
            <p className="font-serif text-lg italic text-ink-muted">“{current.example}”</p>
          </div>
        ) : (
          <p className="text-sm text-ink-subtle">Say the meaning to yourself, then reveal it.</p>
        )}
      </div>

      {revealed ? (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" size="lg" onClick={() => answer(false)} disabled={review.isPending}>
            <RotateCcw className="size-4" aria-hidden />
            Not yet <Kbd>1</Kbd>
          </Button>
          <Button size="lg" onClick={() => answer(true)} loading={review.isPending}>
            <Check className="size-4" aria-hidden />I knew it <Kbd>2</Kbd>
          </Button>
        </div>
      ) : (
        <Button size="lg" onClick={() => setRevealed(true)} autoFocus>
          Show meaning <Kbd>Space</Kbd>
        </Button>
      )}
    </section>
  );
}
