'use client';

import type { PassageSummary } from '@readup/types';
import { ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, Clock, ListChecks } from 'lucide-react';
import Link from 'next/link';
import { LevelBadge } from '@/components/ui/data';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useBookmarksStore } from './bookmarks-store';

export function PassageCard({
  passage,
  featured = false,
  isCompleted = false,
}: {
  passage: PassageSummary;
  featured?: boolean;
  isCompleted?: boolean;
}) {
  const isBookmarked = useBookmarksStore((state) => state.isBookmarked(passage.id));
  const toggleBookmark = useBookmarksStore((state) => state.toggleBookmark);

  return (
    <article
      className={cn(
        'group relative flex h-full flex-col gap-4 rounded-xl border p-6 shadow-[0_1px_2px_rgba(20,25,35,0.04)] transition-all focus-within:ring-2 focus-within:ring-primary/40 hover:border-primary/40 hover:shadow-md',
        featured ? 'border-primary/25 bg-surface-mid/75' : 'border-outline/85 bg-surface-low hover:bg-surface-low',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <LevelBadge level={passage.levelSlug} cefr={passage.cefr} />
          {isCompleted && (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[0.65rem] font-medium tracking-wide text-primary"
              title="You have completed this passage"
            >
              <CheckCircle2 className="size-3" aria-hidden />
              Completed
            </span>
          )}
        </div>
        <div className="relative z-10 flex items-center gap-2">
          <span className="label text-[0.65rem] text-ink-subtle">{passage.topic}</span>
          <button
            type="button"
            onClick={() => toggleBookmark(passage.id)}
            aria-label={isBookmarked ? 'Remove from saved bookmarks' : 'Save passage to bookmarks'}
            aria-pressed={isBookmarked}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark passage'}
            className={cn(
              'rounded p-1 text-ink-subtle transition-colors hover:bg-surface-high hover:text-ink',
              isBookmarked && 'text-primary hover:text-primary',
            )}
          >
            {isBookmarked ? (
              <BookmarkCheck className="size-4 fill-primary/20 text-primary" aria-hidden />
            ) : (
              <Bookmark className="size-4" aria-hidden />
            )}
          </button>
        </div>
      </div>
      <h3 className={cn('font-sans font-bold leading-snug tracking-tight text-ink', featured ? 'text-2xl' : 'text-xl')}>
        <Link
          href={`/practice/${passage.id}`}
          className="after:absolute after:inset-0 focus:outline-none focus-visible:underline"
        >
          {passage.title}
        </Link>
      </h3>
      <p className="flex-1 text-sm leading-relaxed text-ink-muted">{passage.summary}</p>
      <Link href={`/read?passage=${encodeURIComponent(passage.id)}`} aria-label={`Read ${passage.title} untimed`}
        className="relative z-10 w-fit text-sm text-primary underline underline-offset-4">
        Read untimed
      </Link>
      <div className="flex items-center justify-between gap-3 pt-2 text-xs text-ink-subtle">
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="whitespace-nowrap">{formatNumber(passage.wordCount)} words</span>
          <span className="flex items-center gap-1 whitespace-nowrap">
            <Clock className="size-3.5" aria-hidden />≈ {passage.estimatedMinutes} min
          </span>
          <span className="flex items-center gap-1 whitespace-nowrap">
            <ListChecks className="size-3.5" aria-hidden />
            {passage.questionCount} questions
          </span>
        </span>
        <ArrowRight className="size-4 text-primary transition-transform group-hover:translate-x-1" aria-hidden />
      </div>
    </article>
  );
}
