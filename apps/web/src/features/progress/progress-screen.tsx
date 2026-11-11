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
      <h2 className="font-serif text-2xl text-ink">Speed</h2>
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
      <h2 className="font-serif text-2xl text-ink">Comprehension</h2>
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
      <h2 className="font-serif text-2xl text-ink">Daily reading</h2>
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
  const totalPages =
    sessions.data && typeof sessions.data.total === 'number'
      ? Math.max(1, Math.ceil(sessions.data.total / HISTORY_PAGE_SIZE))
      : 1;

  return (
    <Panel>
      <h2 className="mb-6 font-serif text-2xl text-ink">Session history</h2>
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
          title="No sessions yet"
          action={<ButtonLink href="/library">Read your first passage</ButtonLink>}
        >
          Complete a reading session and its quiz to see your speed, comprehension and streak here.
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Progress" title="Your progress" description={recommendation.message} />

      <div className="grid grid-cols-2 gap-px lg:grid-cols-4">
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
      <p className="mb-px bg-surface-low px-6 py-3 text-xs text-ink-subtle">
        {pluralize(summary.totalSessions, 'session')} · {formatMinutes(summary.totalMinutes, true)} of reading ·{' '}
        {summary.totalWords.toLocaleString('en')} words read
      </p>

      <div className="mt-px grid gap-px xl:grid-cols-2">
        <SpeedChart trend={trend} />
        <ComprehensionChart trend={trend} />
      </div>
      <div className="mt-px">
        <ActivityChart activity={activity} goalMinutes={summary.today.goalMinutes} />
      </div>

      <div className="mt-px grid gap-px lg:grid-cols-[1fr_2fr]">
        <Panel>
          <h2 className="mb-6 font-serif text-2xl text-ink">By level</h2>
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
    </>
  );
}
