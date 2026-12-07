'use client';

import type { HabitGoalKind, HabitStrand } from '@readup/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PauseCircle, PlayCircle, Settings2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { Panel, ProgressBar } from '@/components/ui/data';
import { useIdentity } from '@/features/auth/auth-store';
import { api, queryKeys } from '@/lib/api';
import { cn } from '@/lib/utils';

const ALL_STRANDS: Array<{ id: HabitStrand; label: string }> = [
  { id: 'READING', label: 'Reading' },
  { id: 'BOOKS', label: 'Chapter Books' },
  { id: 'COMPREHENSION', label: 'Comprehension' },
  { id: 'FLUENCY', label: 'Fluency' },
  { id: 'SPELLING', label: 'Spelling' },
  { id: 'VOCABULARY', label: 'Vocabulary' },
];

export function HabitsPanel({ timezone = 'UTC' }: { timezone?: string }) {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const queryClient = useQueryClient();

  const summary = useQuery({
    queryKey: queryKeys.habits,
    queryFn: api.habits.summary,
    enabled: identityReady,
    staleTime: 30_000,
  });

  const [editing, setEditing] = useState(false);
  const [goalKind, setGoalKind] = useState<HabitGoalKind>('MINUTES');
  const [targetValue, setTargetValue] = useState(10);
  const [eligibleStrands, setEligibleStrands] = useState<HabitStrand[]>([
    'READING',
    'BOOKS',
    'COMPREHENSION',
    'FLUENCY',
    'SPELLING',
    'VOCABULARY',
  ]);
  const [hideStreak, setHideStreak] = useState(false);
  const [paused, setPaused] = useState(false);

  const openEditor = () => {
    if (summary.data) {
      setGoalKind(summary.data.config.goalKind);
      setTargetValue(summary.data.config.targetValue);
      setEligibleStrands(summary.data.config.eligibleStrands);
      setHideStreak(summary.data.config.hideStreak);
      setPaused(summary.data.config.paused);
    }
    setEditing(true);
  };

  const updateMutation = useMutation({
    mutationFn: api.habits.updateConfig,
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.habits });
      setEditing(false);
      toast.success(`Habit goal v${updated.version} saved (applies prospectively from now).`);
    },
  });

  const cfg = summary.data?.config;
  const activeKind = cfg?.goalKind ?? 'MINUTES';
  const activeTarget = cfg?.targetValue ?? 10;
  const activeCurrent =
    activeKind === 'MINUTES'
      ? (summary.data?.todayEligibleMinutes ?? 0)
      : (summary.data?.todayEligibleActivities ?? 0);

  const toggleStrand = (strand: HabitStrand) => {
    setEligibleStrands((prev) => {
      if (prev.includes(strand)) {
        return prev.length > 1 ? prev.filter((s) => s !== strand) : prev;
      }
      return [...prev, strand];
    });
  };

  const gapDays = summary.data?.daysSinceLastActive ?? null;
  const showGentleReturn = gapDays !== null && gapDays >= 2 && !cfg?.paused;

  return (
    <Panel className="mt-4 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="label text-primary">Reading habits · gentle &amp; configurable (8.2)</span>
          <h2 className="mt-1 font-sans text-xl font-semibold tracking-tight text-ink">
            {cfg?.paused
              ? 'Goal paused — history preserved'
              : activeKind === 'MINUTES'
                ? `Today: ${activeCurrent} of ${activeTarget} eligible min`
                : `Today: ${activeCurrent} of ${activeTarget} eligible activities`}
          </h2>
          {summary.data && (
            <p className="mt-1 text-xs text-ink-muted">
              Local date {summary.data.todayLocalDate} · Counts{' '}
              {(cfg?.eligibleStrands ?? ALL_STRANDS.map((s) => s.id))
                .map((s) => ALL_STRANDS.find((a) => a.id === s)?.label ?? s)
                .join(', ')}
              {' · '}Weekly total: {summary.data.weeklyMinutes} min ({summary.data.weeklyActivities} activities)
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {cfg && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                updateMutation.mutate({
                  goalKind: cfg.goalKind,
                  targetValue: cfg.targetValue,
                  eligibleStrands: cfg.eligibleStrands,
                  paused: !cfg.paused,
                  hideStreak: cfg.hideStreak,
                  timezone: cfg.timezone || timezone,
                })
              }
            >
              {cfg.paused ? <PlayCircle className="size-4" aria-hidden /> : <PauseCircle className="size-4" aria-hidden />}
              {cfg.paused ? 'Resume goal' : 'Pause goal'}
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => (editing ? setEditing(false) : openEditor())}>
            <Settings2 className="size-4" aria-hidden />
            {editing ? 'Close settings' : 'Adjust habit goal'}
          </Button>
        </div>
      </div>

      {!cfg?.paused && (
        <ProgressBar
          value={activeCurrent}
          max={activeTarget}
          label="Eligible daily habit progress"
        />
      )}

      {showGentleReturn && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/25 bg-primary/[0.05] p-4">
          <div className="space-y-1">
            <span className="label flex items-center gap-1.5 text-primary">
              <Sparkles className="size-3.5" aria-hidden />
              Welcome back after {gapDays} days away
            </span>
            <p className="text-sm text-ink-muted">
              No catch-up penalty—pick up with a short 5-minute activity on your Skill Path or resume any chapter.
            </p>
          </div>
          <ButtonLink href="/path" size="sm">
            Open 5-min gentle resume
          </ButtonLink>
        </div>
      )}

      {editing && (
        <div className="space-y-4 border-t border-outline/75 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1 text-sm">
              <span className="label text-xs text-ink-muted">Goal unit</span>
              <select
                value={goalKind}
                onChange={(e) => setGoalKind(e.target.value as HabitGoalKind)}
                className="w-full rounded-lg border border-outline bg-surface-low px-3.5 py-2 text-ink focus:border-primary focus:outline-none"
              >
                <option value="MINUTES">Eligible minutes per day</option>
                <option value="ACTIVITIES">Eligible activities per day</option>
                <option value="DAYS">Target check-ins per week</option>
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="label text-xs text-ink-muted">Daily/weekly target</span>
              <input
                type="number"
                min={1}
                max={240}
                value={targetValue}
                onChange={(e) => setTargetValue(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-outline bg-surface-low px-3.5 py-2 text-ink focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="space-y-2">
            <span className="label text-xs text-ink-muted">Strands that count toward this goal</span>
            <div className="flex flex-wrap gap-2">
              {ALL_STRANDS.map((s) => {
                const selected = eligibleStrands.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleStrand(s.id)}
                    className={cn(
                      'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                      selected
                        ? 'bg-primary text-on-primary shadow-2xs'
                        : 'border border-outline/70 bg-surface-mid text-ink-muted hover:text-ink',
                    )}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={hideStreak}
              onChange={(e) => setHideStreak(e.target.checked)}
            />
            Hide streak counter and show neutral completion feedback only
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-subtle">
              Changes take effect prospectively from the moment you save.
            </span>
            <Button
              size="sm"
              loading={updateMutation.isPending}
              onClick={() =>
                updateMutation.mutate({
                  goalKind,
                  targetValue,
                  eligibleStrands,
                  paused,
                  hideStreak,
                  timezone,
                })
              }
            >
              Save habit rule
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}

