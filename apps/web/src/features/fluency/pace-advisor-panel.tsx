'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Gauge, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { useIdentity } from '@/features/auth/auth-store';
import { useProfile, useUpdateProfile } from '@/features/auth/use-profile';
import { api, queryKeys } from '@/lib/api';
import { errorMessage } from '@/lib/api-client';
import { buildPaceAdvice } from './pace-advisor';

export function PaceAdvisorPanel() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();

  const sessions = useQuery({
    queryKey: ['sessions', 'pace-advisor'],
    queryFn: () => api.sessions(1, 30),
    enabled: identityReady && Boolean(profile?.onboarded),
    staleTime: 3 * 60_000,
  });

  const [dismissed, setDismissed] = useState(false);
  const [undoWpm, setUndoWpm] = useState<number | null>(null);

  if (!profile) return null;

  const sessionList = Array.isArray(sessions.data?.items) ? sessions.data.items : [];
  const advice = buildPaceAdvice({
    sessions: sessionList,
    currentTargetWpm: profile.targetWpm,
    activeLevelSlug: profile.levelSlug,
  });

  const acceptWpm = (nextWpm: number) => {
    const prev = profile.targetWpm;
    updateProfile.mutate(
      { targetWpm: nextWpm },
      {
        onSuccess: (updated) => {
          queryClient.setQueryData(queryKeys.me, updated);
          setUndoWpm(prev);
          toast.success(`Training pace updated to ${nextWpm} WPM (reversible).`);
        },
        onError: (err) => toast.error(errorMessage(err)),
      },
    );
  };

  const revertWpm = () => {
    if (undoWpm === null) return;
    const prev = undoWpm;
    updateProfile.mutate(
      { targetWpm: prev },
      {
        onSuccess: (updated) => {
          queryClient.setQueryData(queryKeys.me, updated);
          setUndoWpm(null);
          toast.success(`Reverted training pace to ${prev} WPM.`);
        },
        onError: (err) => toast.error(errorMessage(err)),
      },
    );
  };

  return (
    <Panel className="mt-4 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="label flex items-center gap-1.5 text-primary">
            <SlidersHorizontal className="size-3.5" aria-hidden />
            Learner-controlled pace advice (Feature 6.4)
          </span>
          <h2 className="mt-1 font-sans text-xl font-semibold tracking-tight text-ink">{advice.headline}</h2>
          <p className="mt-1 text-xs text-ink-subtle">{advice.historyLabel}</p>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-outline bg-surface-lowest px-4 py-2.5 text-xs">
          <div>
            <span className="label block text-[0.6rem] text-ink-subtle">Latest self-paced</span>
            <span className="font-sans text-lg font-bold tracking-tight tabular-nums text-ink">
              {advice.latestWpm !== null ? `${advice.latestWpm} WPM` : '—'}
            </span>
          </div>
          <div>
            <span className="label block text-[0.6rem] text-ink-subtle">Understanding</span>
            <span className="font-sans text-lg font-bold tracking-tight tabular-nums text-ink">
              {advice.latestComprehension !== null ? `${advice.latestComprehension}%` : '—'}
            </span>
          </div>
          <div>
            <span className="label block text-[0.6rem] text-primary">Training pace</span>
            <span className="font-sans text-lg font-bold tracking-tight tabular-nums text-ink">{profile.targetWpm} WPM</span>
          </div>
        </div>
      </div>

      <p className="text-sm text-ink-muted">{advice.reason}</p>

      {undoWpm !== null && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 bg-surface-mid p-3 text-xs">
          <span>
            Target changed from <strong>{undoWpm} WPM</strong> to <strong>{profile.targetWpm} WPM</strong>.
          </span>
          <Button variant="ghost" size="sm" onClick={revertWpm} loading={updateProfile.isPending}>
            <RotateCcw className="size-3.5" aria-hidden />
            Undo change (restore {undoWpm} WPM)
          </Button>
        </div>
      )}

      {!dismissed && advice.suggestedTargetWpm !== null && advice.suggestedTargetWpm !== profile.targetWpm && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-high pt-3">
          <span className="text-xs text-ink-muted">
            Preview change for next paced session: <strong>{profile.targetWpm}</strong> →{' '}
            <strong className="text-primary">{advice.suggestedTargetWpm} WPM</strong>
          </span>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              loading={updateProfile.isPending}
              onClick={() => acceptWpm(advice.suggestedTargetWpm!)}
            >
              <Gauge className="size-3.5" aria-hidden />
              Accept {advice.suggestedTargetWpm} WPM
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setDismissed(true)}>
              <X className="size-3.5" aria-hidden />
              Dismiss suggestion
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
}

