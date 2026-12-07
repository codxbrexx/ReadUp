'use client';

import type { HabitStrand } from '@readup/types';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Clock, Compass, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/data';
import { useDueClock } from '@/hooks/use-due-clock';
import { useIdentity } from '@/features/auth/auth-store';
import { useProfile } from '@/features/auth/use-profile';
import { useComprehensionStore } from '@/features/comprehension/comprehension-sync';
import { useSpellingStore } from '@/features/spelling/spelling-store';
import { api, queryKeys } from '@/lib/api';
import { levelName } from '@/lib/format';
import { cn } from '@/lib/utils';
import { HabitsPanel } from '@/features/habits/habits-panel';
import { buildSkillPath } from './skill-path';

const STRAND_OPTIONS: Array<{ id: HabitStrand | 'ALL'; label: string }> = [
  { id: 'ALL', label: 'All strands' },
  { id: 'READING', label: 'Reading' },
  { id: 'COMPREHENSION', label: 'Comprehension' },
  { id: 'FLUENCY', label: 'Fluency' },
  { id: 'SPELLING', label: 'Spelling' },
  { id: 'VOCABULARY', label: 'Vocabulary' },
  { id: 'BOOKS', label: 'Chapter Books' },
];

const BUDGET_OPTIONS = [5, 10, 20] as const;

export function PathScreen() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const { data: profile } = useProfile();

  const [focusStrand, setFocusStrand] = useState<HabitStrand | 'ALL'>('ALL');
  const [budgetMinutes, setBudgetMinutes] = useState<number>(10);
  const [overrideMode, setOverrideMode] = useState<'auto' | 'easier' | 'stretch'>('auto');

  const progress = useQuery({ queryKey: queryKeys.progress, queryFn: api.progress, enabled: identityReady });
  const savedWords = useQuery({ queryKey: queryKeys.savedWords, queryFn: api.savedWords, enabled: identityReady });
  const compSummary = useQuery({
    queryKey: queryKeys.comprehension,
    queryFn: api.comprehension.summary,
    enabled: identityReady,
  });
  const fluencySummary = useQuery({ queryKey: queryKeys.fluency, queryFn: api.fluency.summary, enabled: identityReady });

  const localCompAttempts = useComprehensionStore((s) => s.localAttempts);
  const notebook = useSpellingStore((s) => s.notebook);
  const nowTs = useDueClock(Object.values(notebook).map((c) => c.nextReviewAt));
  const dueSpellingCount = Object.values(notebook).filter(
    (card) => Date.parse(card.nextReviewAt) <= nowTs,
  ).length;

  const plan = buildSkillPath({
    focusStrand,
    budgetMinutes,
    overrideMode,
    dueVocabularyCount: savedWords.data?.stats.due ?? 0,
    dueSpellingCount,
    completedSessionCount: progress.data?.summary.totalSessions ?? 0,
    comprehensionAttempts: compSummary.data?.recent ?? localCompAttempts,
    fluencyRuns: fluencySummary.data?.recent ?? [],
    preferredBand: profile ? levelName(profile.levelSlug) : 'Intermediate',
  });

  return (
    <>
      <PageHeader
        eyebrow="Personal Learning Path · Phase 1.3 & 8.2"
        title="What to practise next"
        description="Pick a focus strand and your available minutes. ReadUp recommends a short sequence anchored in your due reviews and distinct independent evidence."
      />

      <Panel className="mb-4 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="label flex items-center gap-1.5 text-primary">
              <Compass className="size-3.5" aria-hidden />
              Focus strand
            </span>
            <div className="flex flex-wrap gap-2">
              {STRAND_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFocusStrand(opt.id)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                    focusStrand === opt.id
                      ? 'bg-primary text-on-primary shadow-2xs'
                      : 'border border-outline/70 bg-surface-mid text-ink-muted hover:text-ink',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="label flex items-center gap-1.5 text-primary">
              <Clock className="size-3.5" aria-hidden />
              Time budget
            </span>
            <div className="flex gap-2">
              {BUDGET_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setBudgetMinutes(mins)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                    budgetMinutes === mins
                      ? 'bg-primary text-on-primary shadow-2xs'
                      : 'border border-outline/70 bg-surface-mid text-ink-muted hover:text-ink',
                  )}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="label flex items-center gap-1.5 text-primary">
              <SlidersHorizontal className="size-3.5" aria-hidden />
              Learner override
            </span>
            <div className="flex gap-2">
              {(['auto', 'easier', 'stretch'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setOverrideMode(mode)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                    overrideMode === mode
                      ? 'border border-primary bg-primary/[0.08] text-primary shadow-2xs'
                      : 'border border-outline/70 bg-surface-mid text-ink-muted hover:text-ink',
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="rounded-lg border border-outline/70 bg-surface-mid p-4 text-sm text-ink-muted">
          <strong className="text-ink">Why this path:</strong> {plan.rationale}
        </p>

        {plan.overBudgetNotice && (
          <p role="status" className="rounded-lg border border-primary/25 bg-primary/[0.06] p-3 text-xs text-primary">
            {plan.overBudgetNotice}
          </p>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="label text-primary">1 · Due review</span>
            {plan.reviewStep ? (
              <>
                <h2 className="font-serif text-2xl text-ink">{plan.reviewStep.title}</h2>
                <p className="text-sm text-ink-muted">{plan.reviewStep.description}</p>
                <span className="text-xs text-ink-subtle">~{plan.reviewStep.minutes} min</span>
              </>
            ) : (
              <p className="text-sm text-ink-muted">No overdue words or spelling notebook items right now.</p>
            )}
          </div>
          {plan.reviewStep && (
            <ButtonLink href={plan.reviewStep.href} variant="secondary" size="sm">
              Start review
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          )}
        </Panel>

        <Panel className="flex flex-col justify-between gap-4 border-primary/40 ring-1 ring-primary/20">
          <div className="space-y-2">
            <span className="label text-primary">2 · Recommended next ({plan.nextStep.strand})</span>
            <h2 className="font-serif text-2xl text-ink">{plan.nextStep.title}</h2>
            <p className="text-sm text-ink-muted">{plan.nextStep.description}</p>
            <span className="text-xs text-ink-subtle">
              Band: {plan.nextStep.band} · ~{plan.nextStep.minutes} min
            </span>
          </div>
          <ButtonLink href={plan.nextStep.href}>
            Open task
            <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </Panel>

        <Panel className="flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="label flex items-center gap-1.5 text-primary">
              <Sparkles className="size-3.5" aria-hidden />
              3 · Optional stretch
            </span>
            {plan.stretchStep ? (
              <>
                <h2 className="font-serif text-2xl text-ink">{plan.stretchStep.title}</h2>
                <p className="text-sm text-ink-muted">{plan.stretchStep.description}</p>
                <span className="text-xs text-ink-subtle">~{plan.stretchStep.minutes} min</span>
              </>
            ) : (
              <p className="text-sm text-ink-muted">
                Pass 3 distinct comprehension items independently (currently {plan.distinctIndependentCompCount}/3) or choose “Stretch” above to unlock a harder suggestion.
              </p>
            )}
          </div>
          {plan.stretchStep && (
            <ButtonLink href={plan.stretchStep.href} variant="secondary" size="sm">
              Try stretch
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          )}
        </Panel>
      </div>

      <HabitsPanel timezone={profile?.timezone ?? 'UTC'} />
    </>
  );
}

