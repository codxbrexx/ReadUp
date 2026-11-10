import type { PassageSummary } from '@readup/types';
import { ArrowRight, Clock, ListChecks } from 'lucide-react';
import Link from 'next/link';
import { LevelBadge } from '@/components/ui/data';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

export function PassageCard({ passage, featured = false }: { passage: PassageSummary; featured?: boolean }) {
  return (
    <Link
      href={`/practice/${passage.id}`}
      className={cn(
        'group flex h-full flex-col gap-4 p-6 transition-colors hover:bg-surface-high',
        featured ? 'bg-surface-mid' : 'bg-surface-low',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <LevelBadge level={passage.levelSlug} cefr={passage.cefr} />
        <span className="label text-[0.65rem] text-ink-subtle">{passage.topic}</span>
      </div>
      <h3 className={cn('font-serif leading-snug text-ink', featured ? 'text-3xl' : 'text-2xl')}>{passage.title}</h3>
      <p className="flex-1 text-sm leading-relaxed text-ink-muted">{passage.summary}</p>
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
    </Link>
  );
}
