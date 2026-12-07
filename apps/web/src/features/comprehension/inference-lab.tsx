'use client';

import type { CreateComprehensionAttemptRequest } from '@readup/types';
import { ArrowLeft, Check, Eye, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { cn } from '@/lib/utils';
import { evaluateInferenceResponse, type InferenceTask } from './comprehension-data';

export function InferenceLab({
  task,
  onSaveAttempt,
  onBack,
}: {
  task: InferenceTask;
  onSaveAttempt: (payload: CreateComprehensionAttemptRequest) => void;
  onBack: () => void;
}) {
  const [selectedClaim, setSelectedClaim] = useState<string | null>(null);
  const [selectedClues, setSelectedClues] = useState<string[]>([]);
  const [explanation, setExplanation] = useState('');
  const [checks, setChecks] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof evaluateInferenceResponse> | null>(null);
  const [showModelChain, setShowModelChain] = useState(false);
  const [saved, setSaved] = useState(false);

  const allClaims = [
    ...task.interpretations.map((i) => ({ id: i.claimId, text: i.claimText })),
    ...task.distractors.map((d) => ({ id: d.claimId, text: d.claimText })),
  ];

  const toggleClue = (id: string) => {
    setSelectedClues((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleCheck = () => {
    const res = evaluateInferenceResponse(task, selectedClaim, selectedClues);
    setChecks((c) => c + 1);
    setResult(res);
    if (res.passed) setShowModelChain(true);
  };

  const saveAttempt = () => {
    if (!result?.passed) return;
    const supportMode = checks > 1 || showModelChain && checks === 0 ? 'SUPPORTED' : 'INDEPENDENT';
    const hasWrittenNote = explanation.trim().length > 0;
    onSaveAttempt({
      attemptId: `inf-${task.id}-${Date.now()}`,
      activityType: 'INFERENCE',
      itemId: task.id,
      itemVersion: task.version,
      band: task.band,
      title: task.title,
      supportMode,
      passed: true,
      scoreLabel: hasWrittenNote
        ? 'Inference + clues + self-note'
        : 'Inference + clues verified (written note skipped)',
      details: {
        claimId: selectedClaim,
        clueIds: selectedClues,
        explanationStatus: hasWrittenNote ? 'self-reviewed' : 'unassessed-skipped',
      },
    });
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Comprehension Lab
        </Button>
        <span className="label text-primary">{task.band} · Inference &amp; Clues (5.4)</span>
      </div>

      <Panel className="space-y-5">
        <div>
          <h2 className="font-serif text-3xl text-ink">{task.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Select both a supported inference claim and the internal passage clues behind it.
          </p>
        </div>

        <div className="space-y-2">
          {task.sentences.map((s) => {
            const active = selectedClues.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleClue(s.id)}
                className={cn(
                  'flex w-full items-start gap-3 p-4 text-left transition-colors',
                  active
                    ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                    : 'bg-surface-lowest text-ink-muted hover:bg-surface-mid hover:text-ink',
                )}
              >
                <span className="label mt-1 shrink-0 text-primary">{s.label}</span>
                <span className="font-serif text-lg leading-relaxed">{s.text}</span>
              </button>
            );
          })}
        </div>

        <fieldset className="space-y-2 border-t border-surface-high pt-4">
          <legend className="font-serif text-xl text-ink">{task.prompt}</legend>
          <div className="space-y-2">
            {allClaims.map((claim) => (
              <button
                key={claim.id}
                type="button"
                role="radio"
                aria-checked={selectedClaim === claim.id}
                onClick={() => setSelectedClaim(claim.id)}
                className={cn(
                  'block w-full px-4 py-3 text-left text-sm transition-colors',
                  selectedClaim === claim.id
                    ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                    : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                )}
              >
                {claim.text}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block space-y-1">
          <span className="text-xs text-ink-subtle">
            Optional: explain how your clues connect to the conclusion (unassessed reflection—skip any time)
          </span>
          <textarea
            rows={2}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Clue → why it points to this conclusion..."
            className="w-full rounded-lg border border-outline bg-surface-low px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </label>

        {result && (
          <p
            role="status"
            className={cn(
              'p-4 text-sm font-medium',
              result.passed ? 'bg-success/10 text-success' : 'bg-surface-mid text-ink',
            )}
          >
            {result.message}
          </p>
        )}

        {showModelChain && (
          <div className="space-y-2 bg-surface-mid p-4 text-sm">
            <span className="label text-primary">Model reasoning chains &amp; counterexample</span>
            {task.interpretations.map((interp) => (
              <p key={interp.claimId} className="text-ink">
                {interp.reasoningChain}
              </p>
            ))}
            <p className="text-xs text-ink-muted">{task.counterexampleNote}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={handleCheck} disabled={!selectedClaim}>
            <HelpCircle className="size-4" aria-hidden />
            Check inference &amp; clues
          </Button>
          {!showModelChain && (
            <Button variant="ghost" onClick={() => setShowModelChain(true)}>
              <Eye className="size-4" aria-hidden />
              See reasoning chain
            </Button>
          )}
          {!saved ? (
            <Button onClick={saveAttempt} disabled={!result?.passed}>
              <Check className="size-4" aria-hidden />
              Save inference attempt
            </Button>
          ) : (
            <Button onClick={onBack}>Back to Comprehension Lab</Button>
          )}
        </div>
      </Panel>
    </div>
  );
}

