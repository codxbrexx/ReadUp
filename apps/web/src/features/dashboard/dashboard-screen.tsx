'use client';

import { useQuery } from '@tanstack/react-query';
import { BookMarked, Flame, Gauge, Target } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader, Panel, ProgressBar, StatTile } from '@/components/ui/data';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/feedback';
import { useIdentity } from '@/features/auth/auth-store';
import { useProfile } from '@/features/auth/use-profile';
import { HabitsPanel } from '@/features/habits/habits-panel';
import { PassageCard } from '@/features/library/passage-card';
import { api, queryKeys } from '@/lib/api';
import { formatMinutes, levelName, pluralize } from '@/lib/format';

function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardScreen() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const { data: profile } = useProfile();
  const progress = useQuery({ queryKey: queryKeys.progress, queryFn: api.progress });
  const recommended = useQuery({ queryKey: queryKeys.recommended, queryFn: api.recommended });
  const saved = useQuery({ queryKey: queryKeys.savedWords, queryFn: api.savedWords });
  const habits = useQuery({
    queryKey: queryKeys.habits,
    queryFn: api.habits.summary,
    enabled: identityReady,
    staleTime: 3 * 60_000,
  });

  if (progress.isError) return <ErrorState error={progress.error} onRetry={() => void progress.refetch()} />;

  const summary = progress.data?.summary;
  const firstSession = summary?.totalSessions === 0;
  const due = saved.data?.stats.due ?? 0;

  return (
    <>
      <PageHeader
        eyebrow={profile ? `${levelName(profile.levelSlug)} level · ${profile.targetWpm} WPM training pace` : undefined}
        title={`${greeting()}${profile ? `, ${profile.name.split(' ')[0]}` : ''}.`}
        description={
          firstSession
            ? 'Start with a Measure session. Read at your natural pace so ReadUp can find your baseline speed and comprehension.'
            : progress.data?.recommendation.message
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Panel className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="label">Today</h2>
            {summary && !habits.data?.config.hideStreak && (
              <span className="flex items-center gap-2 text-sm text-ink">
                <Flame className={summary.currentStreak > 0 ? 'size-4 text-primary' : 'size-4 text-ink-subtle'} aria-hidden />
                {summary.currentStreak > 0 ? `${pluralize(summary.currentStreak, 'day')} streak` : 'No streak yet'}
              </span>
            )}
          </div>
          {summary ? (
            <>
              <p className="font-sans text-4xl font-bold tracking-tight tabular-nums text-ink">
                {summary.today.minutes}
                <span className="ml-2 font-sans text-sm font-normal text-ink-muted">of {summary.today.goalMinutes} min</span>
              </p>
              <ProgressBar value={summary.today.minutes} max={summary.today.goalMinutes} label="Daily reading goal" />
              <p className="text-sm text-ink-muted">
                {summary.today.minutes >= summary.today.goalMinutes
                  ? 'Daily goal reached. Anything more is a bonus.'
                  : `${pluralize(summary.today.sessions, 'session')} today. A little every day beats a lot once a week.`}
              </p>
            </>
          ) : (
            <Skeleton className="h-28" />
          )}
        </Panel>

        <div className="flex flex-col rounded-xl border border-outline/85 bg-surface-low p-6 shadow-[0_1px_3px_rgba(20,25,35,0.04)] md:p-8">
          <h2 className="label mb-5">{firstSession ? 'Your first passage' : 'Recommended next'}</h2>
          {recommended.isPending ? (
            <Skeleton className="h-48" />
          ) : recommended.isError ? (
            <ErrorState error={recommended.error} onRetry={() => void recommended.refetch()} />
          ) : recommended.data?.passage ? (
            <PassageCard passage={recommended.data.passage} featured />
          ) : (
            <EmptyState title="The library is empty">An administrator needs to publish passages first.</EmptyState>
          )}
        </div>
      </div>

      {summary && !firstSession && (
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile label="Avg. speed" value={summary.averageWpm} unit="WPM" hint={`Best ${summary.bestWpm} WPM`} icon={<Gauge className="size-4" />} />
          <StatTile label="Comprehension" value={`${summary.averageComprehension}%`} hint="Average quiz score" icon={<Target className="size-4" />} />
          <StatTile label="Effective rate" value={summary.averageEffectiveWpm} unit="WPM" hint="Words understood per minute" accent />
          <StatTile label="Sessions" value={summary.totalSessions} hint={`${formatMinutes(summary.totalMinutes, true)} of reading`} />
        </div>
      )}

      <div className="mt-4 flex flex-col gap-4 rounded-xl border border-outline/85 bg-surface-low p-6 shadow-[0_1px_3px_rgba(20,25,35,0.04)] md:flex-row md:items-center md:justify-between md:p-8">
        <div className="flex items-start gap-4">
          <BookMarked className="mt-1 size-5 text-primary" aria-hidden />
          <div>
            <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">
              {due > 0 ? `${pluralize(due, 'word')} ready for review` : 'Vocabulary'}
            </h2>
            <p className="text-sm text-ink-muted">
              {saved.data && saved.data.stats.total > 0
                ? `${pluralize(saved.data.stats.total, 'saved word')}, ${saved.data.stats.mastered} mastered.`
                : 'Tap underlined words while reading in Measure mode to save them here.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/vocabulary" variant={due > 0 ? 'primary' : 'secondary'}>
            {due > 0 ? 'Review now' : 'Open vocabulary'}
          </ButtonLink>
          <ButtonLink href="/path" variant="ghost">
            Learning path
          </ButtonLink>
          <ButtonLink href="/books" variant="ghost">
            Chapter books
          </ButtonLink>
          <ButtonLink href="/fluency" variant="ghost">
            Fluency studio
          </ButtonLink>
          <ButtonLink href="/comprehension" variant="ghost">
            Comprehension lab
          </ButtonLink>
          <ButtonLink href="/spelling" variant="ghost">
            Spelling studio
          </ButtonLink>
          <ButtonLink href="/progress" variant="ghost">
            See progress
          </ButtonLink>
        </div>
      </div>

      <HabitsPanel timezone={profile?.timezone} />
    </>
  );
}
