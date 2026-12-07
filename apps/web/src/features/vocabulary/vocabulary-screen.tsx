'use client';

import { MAX_BOX } from '@readup/reading-engine';
import type { SavedWord } from '@readup/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookMarked, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { PageHeader, StatTile } from '@/components/ui/data';
import { EmptyState, ErrorState, PageSpinner } from '@/components/ui/feedback';
import { Input } from '@/components/ui/field';
import { api, queryKeys } from '@/lib/api';
import { errorMessage } from '@/lib/api-client';
import { formatRelativeDay, pluralize } from '@/lib/format';
import { cn } from '@/lib/utils';
import { ReviewSession } from './review-session';

function BoxMeter({ box }: { box: number }) {
  return (
    <span className="flex items-center gap-1" role="img" aria-label={`Box ${box} of ${MAX_BOX}`}>
      {Array.from({ length: MAX_BOX }, (_, i) => (
        <span key={i} className={cn('h-1.5 w-4', i < box ? 'bg-primary' : 'bg-surface-highest')} />
      ))}
    </span>
  );
}

function WordRow({ word, now }: { word: SavedWord; now: number }) {
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: () => api.removeWord(word.id),
    onSuccess: () => {
      toast.success(`“${word.word}” removed.`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.savedWords });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reviewQueue });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const due = new Date(word.nextReviewAt).getTime() <= now;

  return (
    <li className="grid gap-3 rounded-xl border border-outline/85 bg-surface-low p-5 shadow-[0_1px_2px_rgba(20,25,35,0.03)] transition-colors hover:border-primary/30 hover:bg-surface-mid/40 md:grid-cols-[12rem_1fr_auto] md:items-start">
      <div className="flex flex-col gap-1">
        <span className="font-serif text-2xl text-ink">{word.word}</span>
        <span className="label text-[0.65rem]">{word.partOfSpeech}</span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-ink">{word.meaning}</p>
        <p className="font-serif italic text-ink-muted">“{word.example}”</p>
        {word.sourcePassageId && (
          <Link href={`/practice/${word.sourcePassageId}`} className="w-fit text-xs text-ink-subtle hover:text-ink hover:underline">
            From the passage you saved it in
          </Link>
        )}
      </div>
      <div className="flex items-center gap-4 md:flex-col md:items-end">
        <BoxMeter box={word.box} />
        <span className={cn('text-xs', due ? 'text-primary' : 'text-ink-subtle')}>
          {due ? 'Due now' : `Next review ${formatRelativeDay(word.nextReviewAt)}`}
        </span>
        <Button variant="ghost" size="icon" onClick={() => remove.mutate()} loading={remove.isPending} aria-label={`Remove ${word.word}`}>
          {!remove.isPending && <Trash2 className="size-4" aria-hidden />}
        </Button>
      </div>
    </li>
  );
}

export function VocabularyScreen() {
  const queryClient = useQueryClient();
  const saved = useQuery({ queryKey: queryKeys.savedWords, queryFn: api.savedWords });
  const [search, setSearch] = useState('');
  const [reviewWords, setReviewWords] = useState<SavedWord[] | null>(null);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [now] = useState(() => Date.now());

  const startReview = async () => {
    setLoadingQueue(true);
    try {
      const queue = await queryClient.fetchQuery({ queryKey: queryKeys.reviewQueue, queryFn: api.reviewQueue, staleTime: 0 });
      if (queue.length === 0) toast.info('Nothing is due right now. Come back later.');
      else setReviewWords(queue);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoadingQueue(false);
    }
  };

  const finishReview = () => {
    setReviewWords(null);
    void queryClient.invalidateQueries({ queryKey: queryKeys.savedWords });
    void queryClient.invalidateQueries({ queryKey: queryKeys.reviewQueue });
  };

  if (reviewWords) return <ReviewSession words={reviewWords} onDone={finishReview} />;
  if (saved.isPending) return <PageSpinner label="Loading vocabulary" />;
  if (saved.isError) return <ErrorState error={saved.error} onRetry={() => void saved.refetch()} />;
  if (!saved.data || !Array.isArray(saved.data.items) || !saved.data.stats) {
    return (
      <ErrorState
        error={new Error('Unable to load vocabulary right now. Please try again.')}
        onRetry={() => void saved.refetch()}
      />
    );
  }

  const { items, stats } = saved.data;
  const needle = search.trim().toLowerCase();
  const visible = needle ? items.filter((w) => w.word.includes(needle) || w.meaning.toLowerCase().includes(needle)) : items;

  return (
    <>
      <PageHeader
        eyebrow="Vocabulary"
        title="Your words"
        description="Words you saved while reading. Each correct review moves a word up a box and pushes its next review further away: 1, 2, 4, 8, then 16 days."
        actions={
          <Button onClick={() => void startReview()} loading={loadingQueue} disabled={stats.due === 0}>
            {stats.due > 0 ? `Review ${pluralize(stats.due, 'word')}` : 'Nothing due'}
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<BookMarked className="size-7" />}
          title="No saved words yet"
          action={<ButtonLink href="/library">Find a passage</ButtonLink>}
        >
          In Measure mode, underlined words have definitions. Tap one and choose Save to vocabulary.
        </EmptyState>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-3 gap-4">
            <StatTile label="Saved" value={stats.total} />
            <StatTile label="Due now" value={stats.due} accent={stats.due > 0} />
            <StatTile label="Mastered" value={stats.mastered} hint={`Reached box ${MAX_BOX}`} />
          </div>
          <label className="relative mb-6 mt-4 block max-w-sm">
            <span className="sr-only">Search saved words</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
            <Input type="search" placeholder="Search words or meanings" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </label>
          {visible.length === 0 ? (
            <p className="text-sm text-ink-muted">No saved words match “{search}”.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {visible.map((word) => (
                <WordRow key={word.id} word={word} now={now} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
