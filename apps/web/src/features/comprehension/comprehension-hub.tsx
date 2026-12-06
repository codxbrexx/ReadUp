'use client';

import { useQuery } from '@tanstack/react-query';
import { FileSpreadsheet, GitCompare, ListOrdered, PenLine, RefreshCw, SearchCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PageHeader, Panel, StatTile } from '@/components/ui/data';
import { useIdentity } from '@/features/auth/auth-store';
import { api, queryKeys } from '@/lib/api';
import {
  COMPARE_TASKS,
  type CompareTask,
  EXHIBIT_TASKS,
  type ExhibitTask,
  INFERENCE_TASKS,
  type InferenceTask,
  LITERAL_TASKS,
  type LiteralEvidenceTask,
  SEQUENCE_TASKS,
  type SequenceTask,
  SUMMARY_TASKS,
  type SummaryTask,
} from './comprehension-data';
import { useComprehensionStore, useComprehensionSync } from './comprehension-sync';
import { InferenceLab } from './inference-lab';
import { LiteralEvidenceLab } from './literal-evidence-lab';
import { MixedFormatLab } from './mixed-format-lab';
import { SequenceLab } from './sequence-lab';
import { SourceCompareLab } from './source-compare-lab';
import { SummaryLab } from './summary-lab';

type ActiveLab =
  | { kind: 'literal'; task: LiteralEvidenceTask }
  | { kind: 'inference'; task: InferenceTask }
  | { kind: 'sequence'; task: SequenceTask }
  | { kind: 'summary'; task: SummaryTask }
  | { kind: 'compare'; task: CompareTask }
  | { kind: 'exhibit'; task: ExhibitTask }
  | null;

export function ComprehensionHub() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const { record, flushPending, pendingCount } = useComprehensionSync();
  const localAttempts = useComprehensionStore((s) => s.localAttempts);
  const pendingQueue = useComprehensionStore((s) => s.pendingQueue);

  const serverSummary = useQuery({
    queryKey: queryKeys.comprehension,
    queryFn: api.comprehension.summary,
    enabled: identityReady,
    staleTime: 30_000,
  });

  const [active, setActive] = useState<ActiveLab>(null);

  if (active?.kind === 'literal') {
    return <LiteralEvidenceLab task={active.task} onSaveAttempt={record} onBack={() => setActive(null)} />;
  }
  if (active?.kind === 'inference') {
    return <InferenceLab task={active.task} onSaveAttempt={record} onBack={() => setActive(null)} />;
  }
  if (active?.kind === 'sequence') {
    return <SequenceLab task={active.task} onSaveAttempt={record} onBack={() => setActive(null)} />;
  }
  if (active?.kind === 'summary') {
    return <SummaryLab task={active.task} onSaveAttempt={record} onBack={() => setActive(null)} />;
  }
  if (active?.kind === 'compare') {
    return <SourceCompareLab task={active.task} onSaveAttempt={record} onBack={() => setActive(null)} />;
  }
  if (active?.kind === 'exhibit') {
    return <MixedFormatLab task={active.task} onSaveAttempt={record} onBack={() => setActive(null)} />;
  }

  const serverRecent = serverSummary.data?.recent ?? [];
  const serverIds = new Set(serverRecent.map((a) => a.attemptId));
  // Merge queued/local attempts not yet acknowledged by server without double-counting
  const pendingIds = new Set(pendingQueue.map((q) => q.attemptId));
  const unackedLocal = localAttempts.filter((a) => pendingIds.has(a.attemptId) && !serverIds.has(a.attemptId));
  const attempts = serverSummary.data ? [...unackedLocal, ...serverRecent] : localAttempts;
  const totalAttempts = serverSummary.data
    ? serverSummary.data.totalAttempts + unackedLocal.length
    : localAttempts.length;
  const independentPasses = serverSummary.data
    ? serverSummary.data.independentPasses +
      unackedLocal.filter((a) => a.passed && a.supportMode === 'INDEPENDENT').length
    : localAttempts.filter((a) => a.passed && a.supportMode === 'INDEPENDENT').length;
  const supportedPasses = serverSummary.data
    ? serverSummary.data.supportedPasses +
      unackedLocal.filter((a) => a.passed && a.supportMode === 'SUPPORTED').length
    : localAttempts.filter((a) => a.passed && a.supportMode === 'SUPPORTED').length;

  return (
    <>
      <PageHeader
        eyebrow="Comprehension Lab"
        title="Understand, synthesize &amp; verify"
        description="Practise ordering events, writing and revising summaries, comparing two sources with citations, and reading timetables and schedules."
        actions={
          pendingCount > 0 ? (
            <Button variant="secondary" size="sm" onClick={() => void flushPending()}>
              <RefreshCw className="size-4" aria-hidden />
              Sync {pendingCount} pending
            </Button>
          ) : undefined
        }
      />

      <div className="mb-px grid grid-cols-2 gap-px lg:grid-cols-4">
        <StatTile label="Lab attempts" value={totalAttempts} hint="Synced across devices" />
        <StatTile label="Independent" value={independentPasses} hint="Passed without hints" accent />
        <StatTile label="Supported" value={supportedPasses} hint="Completed with clues/scaffold" />
        <StatTile label="Pending sync" value={pendingCount} hint={pendingCount === 0 ? 'All saved' : 'Queued offline'} />
      </div>

      {/* 5.2 Literal & Evidence + 5.4 Inference & Clues */}
      <div className="mb-px grid gap-px lg:grid-cols-2">
        <Panel className="space-y-4">
          <div className="flex items-center gap-2">
            <SearchCheck className="size-4 text-primary" aria-hidden />
            <h2 className="font-serif text-2xl text-ink">Literal &amp; textual evidence</h2>
          </div>
          <p className="text-sm text-ink-muted">
            Answer a concrete question and click the exact sentence ID(s) that back it up.
          </p>
          <div className="space-y-2">
            {LITERAL_TASKS.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 bg-surface-mid p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{task.band}</span>
                  <p className="font-serif text-lg text-ink">{task.title}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActive({ kind: 'literal', task })}>
                  Verify
                </Button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" aria-hidden />
            <h2 className="font-serif text-2xl text-ink">Inference &amp; implied clues</h2>
          </div>
          <p className="text-sm text-ink-muted">
            Pair defensible interpretations with internal passage clues and inspect reasoning chains.
          </p>
          <div className="space-y-2">
            {INFERENCE_TASKS.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 bg-surface-mid p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{task.band}</span>
                  <p className="font-serif text-lg text-ink">{task.title}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActive({ kind: 'inference', task })}>
                  Infer
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* 5.3 Sequencing & Retell + 5.5 Summaries */}
      <div className="mb-px grid gap-px lg:grid-cols-2">
        <Panel className="space-y-4">
          <div className="flex items-center gap-2">
            <ListOrdered className="size-4 text-primary" aria-hidden />
            <h2 className="font-serif text-2xl text-ink">Sequencing &amp; retelling</h2>
          </div>
          <p className="text-sm text-ink-muted">
            Arrange steps with Move earlier/later (accepting independent parallel steps) and retell in your own words.
          </p>
          <div className="space-y-2">
            {SEQUENCE_TASKS.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 bg-surface-mid p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{task.band}</span>
                  <p className="font-serif text-lg text-ink">{task.title}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActive({ kind: 'sequence', task })}>
                  Open
                </Button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="space-y-4">
          <div className="flex items-center gap-2">
            <PenLine className="size-4 text-primary" aria-hidden />
            <h2 className="font-serif text-2xl text-ink">Summaries &amp; main ideas</h2>
          </div>
          <p className="text-sm text-ink-muted">
            Draft a summary first, inspect the concept rubric and model, then save a revised version.
          </p>
          <div className="space-y-2">
            {SUMMARY_TASKS.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 bg-surface-mid p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{task.band}</span>
                  <p className="font-serif text-lg text-ink">{task.title}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActive({ kind: 'summary', task })}>
                  Draft
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* 5.6 Compare Sources + 5.7 Mixed-Format Exhibits */}
      <div className="mb-px grid gap-px lg:grid-cols-2">
        <Panel className="space-y-4">
          <div className="flex items-center gap-2">
            <GitCompare className="size-4 text-primary" aria-hidden />
            <h2 className="font-serif text-2xl text-ink">Compare sources &amp; arguments</h2>
          </div>
          <p className="text-sm text-ink-muted">
            Separate shared facts from causal claims and cite exact source-attributed sentences.
          </p>
          <div className="space-y-2">
            {COMPARE_TASKS.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 bg-surface-mid p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{task.band}</span>
                  <p className="font-serif text-lg text-ink">{task.title}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActive({ kind: 'compare', task })}>
                  Compare
                </Button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="space-y-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="size-4 text-primary" aria-hidden />
            <h2 className="font-serif text-2xl text-ink">Tables, schedules &amp; exhibits</h2>
          </div>
          <p className="text-sm text-ink-muted">
            Read structured rows, units, and footnotes, then select the supporting table cell.
          </p>
          <div className="space-y-2">
            {EXHIBIT_TASKS.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 bg-surface-mid p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{task.band}</span>
                  <p className="font-serif text-lg text-ink">{task.title}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActive({ kind: 'exhibit', task })}>
                  Inspect
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {attempts.length > 0 && (
        <Panel className="space-y-4">
          <h2 className="font-serif text-2xl text-ink">Recent lab evidence ({attempts.length})</h2>
          <ul className="space-y-px bg-surface-mid">
            {attempts.slice(0, 8).map((item) => (
              <li key={item.attemptId} className="flex flex-wrap items-center justify-between gap-3 bg-surface-low p-4 text-sm">
                <div>
                  <span className="label mr-2 text-[0.65rem] text-primary">
                    {item.activityType} · {item.band}
                  </span>
                  <span className="font-serif text-lg text-ink">{item.title}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-ink-muted">
                  <span>{item.scoreLabel}</span>
                  <span className="label text-[0.65rem]">{item.supportMode}</span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}

