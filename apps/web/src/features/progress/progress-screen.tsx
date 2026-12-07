'use client';

import { COMPREHENSION_FLOOR, COMPREHENSION_GOAL } from '@readup/reading-engine';
import type { ActivityDay, TrendPoint } from '@readup/types';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ChartColumn, Flame } from 'lucide-react';
import { useState } from 'react';
import { DataTable } from '@/components/charts/chart-core';
import { ColumnChart } from '@/components/charts/column-chart';
import { LineChart } from '@/components/charts/line-chart';
import { Button, ButtonLink } from '@/components/ui/button';
import { LevelBadge, PageHeader, Panel, StatTile } from '@/components/ui/data';
import { EmptyState, ErrorState, PageSpinner } from '@/components/ui/feedback';
import { useIdentity } from '@/features/auth/auth-store';
import { GRADED_BOOKS } from '@/features/books/books-data';
import { PaceAdvisorPanel } from '@/features/fluency/pace-advisor-panel';
import { useComprehensionStore } from '@/features/comprehension/comprehension-sync';
import { useDeviceBest } from '@/features/reading-room/device-record';
import { DETECTIVE_CASES, LADDER_PACKS } from '@/features/reading-room/game-packs';
import { ROUND_COUNT } from '@/features/reading-room/rounds';
import { useSpellingStore } from '@/features/spelling/spelling-store';
import { api, queryKeys } from '@/lib/api';
import { formatDate, formatDuration, formatMinutes, pluralize } from '@/lib/format';

const ACCENT = 'var(--color-chart-accent)';
const CONTEXT = 'var(--color-chart-context)';
const COMPREHENSION = 'var(--color-chart-comprehension)';
const HISTORY_PAGE_SIZE = 10;

const shortDate = (iso: string) => new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(new Date(iso));
const dayLabel = (date: string) => shortDate(`${date}T12:00:00Z`);

function SpeedChart({ trend }: { trend: TrendPoint[] }) {
  return (
    <Panel>
      <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Speed</h2>
      <p className="mb-6 mt-1 text-sm text-ink-muted">
        Your last {pluralize(trend.length, 'session')}. Effective rate counts only the words you understood.
      </p>
      <LineChart
        label="Reading speed and effective reading rate per session"
        series={[
          { key: 'err', label: 'Effective rate', color: ACCENT, values: trend.map((p) => p.effectiveWpm) },
          { key: 'wpm', label: 'Reading speed', color: CONTEXT, values: trend.map((p) => p.wpm) },
        ]}
        pointTitle={(i) => `${trend[i]?.passageTitle ?? ''} · ${trend[i] ? shortDate(trend[i].completedAt) : ''}`}
        axisLabel={(i) => (trend[i] ? shortDate(trend[i].completedAt) : '')}
        formatValue={(v) => `${v} WPM`}
      />
    </Panel>
  );
}

function ComprehensionChart({ trend }: { trend: TrendPoint[] }) {
  return (
    <Panel>
      <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Comprehension</h2>
      <p className="mb-6 mt-1 text-sm text-ink-muted">
        Below {COMPREHENSION_FLOOR}% ReadUp suggests slowing down. From {COMPREHENSION_GOAL}% it suggests speeding up.
      </p>
      <ColumnChart
        label="Comprehension score per session"
        seriesLabel="Comprehension"
        color={COMPREHENSION}
        maxValue={100}
        references={[
          { value: COMPREHENSION_GOAL, label: `Goal ${COMPREHENSION_GOAL}%` },
          { value: COMPREHENSION_FLOOR, label: `Floor ${COMPREHENSION_FLOOR}%` },
        ]}
        formatValue={(v) => `${v}%`}
        columns={trend.map((point, i) => ({
          key: point.sessionId,
          value: point.comprehension,
          title: `${point.passageTitle} · ${shortDate(point.completedAt)}`,
          axisLabel: i === 0 || i === trend.length - 1 ? shortDate(point.completedAt) : undefined,
        }))}
      />
    </Panel>
  );
}

function ActivityChart({ activity, goalMinutes }: { activity: ActivityDay[]; goalMinutes: number }) {
  const lastIndex = activity.length - 1;
  return (
    <Panel>
      <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Daily reading</h2>
      <p className="mb-6 mt-1 text-sm text-ink-muted">Minutes of active reading over the last 30 days. Today is highlighted.</p>
      <ColumnChart
        label="Minutes read per day, last 30 days"
        seriesLabel="Minutes read"
        color={CONTEXT}
        emphasisColor={ACCENT}
        references={[{ value: goalMinutes, label: `Goal ${goalMinutes} min` }]}
        formatValue={(v) => `${v} min`}
        columns={activity.map((day, i) => ({
          key: day.date,
          value: day.minutes,
          title: `${dayLabel(day.date)} · ${pluralize(day.sessions, 'session')}`,
          axisLabel: i === 0 || i === lastIndex ? dayLabel(day.date) : undefined,
          emphasized: i === lastIndex,
        }))}
      />
      <DataTable
        caption="Minutes read per day"
        columns={['Date', 'Minutes', 'Sessions']}
        rows={[...activity].reverse().map((day) => [dayLabel(day.date), day.minutes, day.sessions])}
      />
    </Panel>
  );
}

function SessionHistory() {
  const [page, setPage] = useState(1);
  const sessions = useQuery({
    queryKey: queryKeys.sessions(page),
    queryFn: () => api.sessions(page, HISTORY_PAGE_SIZE),
    placeholderData: keepPreviousData,
  });
  if (sessions.isError) return <ErrorState error={sessions.error} onRetry={() => void sessions.refetch()} />;
  if (!sessions.isPending && (!sessions.data || !Array.isArray(sessions.data.items))) {
    return (
      <ErrorState
        error={new Error('Unable to load session history right now. Please try again.')}
        onRetry={() => void sessions.refetch()}
      />
    );
  }
  const totalPages =
    sessions.data && typeof sessions.data.total === 'number'
      ? Math.max(1, Math.ceil(sessions.data.total / HISTORY_PAGE_SIZE))
      : 1;

  return (
    <Panel>
      <h2 className="mb-6 font-sans text-xl font-semibold tracking-tight text-ink">Session history</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm" aria-busy={sessions.isFetching}>
          <thead>
            <tr>
              {['Date', 'Passage', 'Mode', 'Time', 'WPM', 'Comprehension', 'Effective'].map((column) => (
                <th key={column} scope="col" className="label pb-3 pr-4 text-[0.65rem]">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={sessions.isFetching ? 'opacity-60' : undefined}>
            {Array.isArray(sessions.data?.items) &&
              sessions.data.items.map((session) => (
              <tr key={session.id} className="odd:bg-surface-mid">
                <td className="py-3 pr-4 text-ink-muted">{session.completedAt ? formatDate(session.completedAt) : ''}</td>
                <td className="py-3 pr-4 text-ink">{session.passageTitle}</td>
                <td className="py-3 pr-4 text-ink-muted">{session.mode.charAt(0) + session.mode.slice(1).toLowerCase()}</td>
                <td className="py-3 pr-4 tabular-nums text-ink-muted">{session.activeDurationMs ? formatDuration(session.activeDurationMs) : ''}</td>
                <td className="py-3 pr-4 tabular-nums text-ink">{session.wpm}</td>
                <td className="py-3 pr-4 tabular-nums text-ink">{session.comprehension}%</td>
                <td className="py-3 pr-4 tabular-nums text-ink">{session.effectiveWpm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <nav aria-label="History pages" className="mt-6 flex items-center justify-between">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="label">
            Page {page} of {totalPages}
          </span>
          <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </nav>
      )}
    </Panel>
  );
}

function CrossStrandJournal() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const spellingBand = useSpellingStore((s) => s.band);
  const spellingVariety = useSpellingStore((s) => s.variety);
  const spellingEvidence = useSpellingStore((s) => s.evidence);
  const notebookCount = useSpellingStore((s) => Object.keys(s.notebook).length);
  const labAttempts = useComprehensionStore((s) => s.localAttempts);
  const pendingLabCount = useComprehensionStore((s) => s.pendingQueue.length);
  const matchBest = useDeviceBest('game:match', ROUND_COUNT);
  const buildBest = useDeviceBest('game:build', ROUND_COUNT);
  const ladderBest = useDeviceBest('game:ladder', LADDER_PACKS.length);
  const detectiveBest = useDeviceBest('game:detective', DETECTIVE_CASES.length);
  const booksProgress = useQuery({
    queryKey: queryKeys.booksProgress,
    queryFn: api.books.listProgress,
    enabled: identityReady,
    staleTime: 3 * 60_000,
  });
  const fluencySummary = useQuery({
    queryKey: queryKeys.fluency,
    queryFn: api.fluency.summary,
    enabled: identityReady,
    staleTime: 3 * 60_000,
  });

  const booksInvalid = identityReady && !booksProgress.isPending && !booksProgress.isError && !Array.isArray(booksProgress.data);
  const fluencyInvalid = identityReady && !fluencySummary.isPending && !fluencySummary.isError && (!fluencySummary.data || typeof fluencySummary.data.totalRuns !== 'number');
  const finishedBooks = Array.isArray(booksProgress.data)
    ? booksProgress.data.filter((b) => b.completedAt !== null).length
    : 0;
  const activeBooks = Array.isArray(booksProgress.data) ? booksProgress.data.length : 0;

  return (
    <Panel className="mt-4 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="label text-primary">Learning journal · all strands</span>
          <h2 className="mt-1 font-sans text-xl font-semibold tracking-tight text-ink">Comprehension, Fluency, Books, Spelling &amp; Games</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/books" variant="secondary" size="sm">
            Chapter Books
          </ButtonLink>
          <ButtonLink href="/fluency" variant="secondary" size="sm">
            Fluency Studio
          </ButtonLink>
          <ButtonLink href="/comprehension" variant="secondary" size="sm">
            Comprehension Lab
          </ButtonLink>
          <ButtonLink href="/spelling" variant="secondary" size="sm">
            Spelling Studio
          </ButtonLink>
          <ButtonLink href="/games" variant="ghost" size="sm">
            Games
          </ButtonLink>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-2 rounded-xl border border-outline/80 bg-surface-mid/60 p-5">
          <span className="label text-primary">Chapter Books (Phase 3.7)</span>
          {!identityReady ? (
            <p className="text-xs text-ink-subtle">Sign in to view synced chapter progress</p>
          ) : booksProgress.isPending ? (
            <p className="text-xs text-ink-subtle">Loading chapter progress…</p>
          ) : booksProgress.isError || booksInvalid ? (
            <div className="space-y-2">
              <p className="text-xs text-error">Unable to load chapter progress</p>
              <Button variant="ghost" size="sm" onClick={() => void booksProgress.refetch()}>
                Try again
              </Button>
            </div>
          ) : (
            <>
              <p className="text-sm text-ink">
                {activeBooks} of {GRADED_BOOKS.length} started · {finishedBooks} finished
              </p>
              <p className="text-xs text-ink-subtle">
                Spoiler-safe recaps stay anchored to confirmed chapters
              </p>
            </>
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-outline/80 bg-surface-mid/60 p-5">
          <span className="label text-primary">Fluency Studio (Phase 6)</span>
          {!identityReady ? (
            <p className="text-xs text-ink-subtle">Sign in to view fluency runs</p>
          ) : fluencySummary.isPending ? (
            <p className="text-xs text-ink-subtle">Loading fluency history…</p>
          ) : fluencySummary.isError || fluencyInvalid ? (
            <div className="space-y-2">
              <p className="text-xs text-error">Unable to load fluency runs</p>
              <Button variant="ghost" size="sm" onClick={() => void fluencySummary.refetch()}>
                Try again
              </Button>
            </div>
          ) : (
            <>
              <p className="text-sm text-ink">
                {fluencySummary.data.repeatedRuns} repeated · {fluencySummary.data.transferRuns} unseen transfer
              </p>
              <p className="text-xs text-ink-subtle">
                {fluencySummary.data.oralRuns} optional private oral rehearsals
              </p>
            </>
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-outline/80 bg-surface-mid/60 p-5">
          <span className="label text-primary">Comprehension Lab (Phase 5)</span>
          <p className="text-sm text-ink">
            {labAttempts.length} {labAttempts.length === 1 ? 'attempt' : 'attempts'} ·{' '}
            {labAttempts.filter((a) => a.passed && a.supportMode === 'INDEPENDENT').length} independent
          </p>
          <p className="text-xs text-ink-subtle">
            {pendingLabCount > 0 ? `${pendingLabCount} queued for sync` : 'Synced with account when signed in'}
          </p>
        </div>

        <div className="space-y-2 rounded-xl border border-outline/80 bg-surface-mid/60 p-5">
          <span className="label text-primary">Spelling Studio ({spellingBand} · {spellingVariety})</span>
          <p className="text-sm text-ink">
            {spellingEvidence.firstTries} first tries · {spellingEvidence.repairs} supported repairs ·{' '}
            {spellingEvidence.delayedRecalls} delayed recalls
          </p>
          <p className="text-xs text-ink-subtle">
            {notebookCount} notebook {notebookCount === 1 ? 'word' : 'words'} ·{' '}
            {spellingEvidence.completedPackIds.length} pattern packs completed
          </p>
        </div>

        <div className="space-y-2 rounded-xl border border-outline/80 bg-surface-mid/60 p-5">
          <span className="label text-primary">Reading Games (separate personal bests)</span>
          <ul className="space-y-1 text-sm text-ink-muted">
            <li>Word match: {matchBest.best >= 0 ? `${matchBest.best} of ${ROUND_COUNT}` : 'Not played yet'}</li>
            <li>Sentence builder: {buildBest.best >= 0 ? `${buildBest.best} of ${ROUND_COUNT}` : 'Not played yet'}</li>
            <li>Word ladder: {ladderBest.best >= 0 ? `${ladderBest.best} of ${LADDER_PACKS.length}` : 'Not played yet'}</li>
            <li>Story detective: {detectiveBest.best >= 0 ? `${detectiveBest.best} of ${DETECTIVE_CASES.length}` : 'Not played yet'}</li>
          </ul>
        </div>
      </div>
    </Panel>
  );
}

export function ProgressScreen() {
  const progress = useQuery({ queryKey: queryKeys.progress, queryFn: api.progress });

  if (progress.isPending) return <PageSpinner label="Loading progress" />;
  if (progress.isError) return <ErrorState error={progress.error} onRetry={() => void progress.refetch()} />;
  if (!progress.data?.summary) {
    return (
      <ErrorState
        error={new Error('Unable to load progress right now. Please try again.')}
        onRetry={() => void progress.refetch()}
      />
    );
  }

  const { summary, trend, activity, levels, recommendation } = progress.data;
  if (summary.totalSessions === 0) {
    return (
      <>
        <PageHeader eyebrow="Progress" title="Your progress" />
        <EmptyState
          icon={<ChartColumn className="size-7" />}
          title="No timed reading sessions yet"
          action={<ButtonLink href="/library">Read your first passage</ButtonLink>}
        >
          Complete a timed reading session and its quiz to see your speed, comprehension and streak here.
        </EmptyState>
        <CrossStrandJournal />
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Progress" title="Your progress" description={recommendation.message} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Effective rate" value={summary.averageEffectiveWpm} unit="WPM" hint="Average words understood per minute" accent />
        <StatTile label="Reading speed" value={summary.averageWpm} unit="WPM" hint={`Best ${summary.bestWpm} WPM`} />
        <StatTile label="Comprehension" value={`${summary.averageComprehension}%`} hint={pluralize(summary.totalSessions, 'quiz', 'quizzes')} />
        <StatTile
          label="Streak"
          value={summary.currentStreak}
          unit={summary.currentStreak === 1 ? 'day' : 'days'}
          hint={`Longest ${pluralize(summary.longestStreak, 'day')}`}
          icon={<Flame className="size-4" />}
        />
      </div>
      <p className="mt-4 rounded-xl border border-outline/75 bg-surface-low px-6 py-3 text-xs text-ink-subtle shadow-2xs">
        {pluralize(summary.totalSessions, 'session')} · {formatMinutes(summary.totalMinutes, true)} of reading ·{' '}
        {summary.totalWords.toLocaleString('en')} words read
      </p>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <SpeedChart trend={trend} />
        <ComprehensionChart trend={trend} />
      </div>
      <div className="mt-4">
        <ActivityChart activity={activity} goalMinutes={summary.today.goalMinutes} />
      </div>
      <PaceAdvisorPanel />

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_2fr]">
        <Panel>
          <h2 className="mb-6 font-sans text-xl font-semibold tracking-tight text-ink">By level</h2>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Average results per reading level</caption>
            <thead>
              <tr>
                {['Level', 'Sessions', 'WPM', 'Comp.'].map((column) => (
                  <th key={column} scope="col" className="label pb-3 pr-3 text-[0.65rem]">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {levels.map((level) => (
                <tr key={level.levelSlug} className="odd:bg-surface-mid">
                  <th scope="row" className="py-3 pr-3 font-normal">
                    <LevelBadge level={level.levelSlug} />
                  </th>
                  <td className="py-3 pr-3 tabular-nums text-ink">{level.sessions}</td>
                  <td className="py-3 pr-3 tabular-nums text-ink">{level.averageWpm}</td>
                  <td className="py-3 pr-3 tabular-nums text-ink">{level.averageComprehension}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <SessionHistory />
      </div>
      <CrossStrandJournal />
    </>
  );
}
