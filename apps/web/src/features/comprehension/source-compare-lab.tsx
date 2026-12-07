'use client';

import type { CreateComprehensionAttemptRequest } from '@readup/types';
import { ArrowLeft, Check, Quote } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { cn } from '@/lib/utils';
import type { CompareTask } from './comprehension-data';
import { createAttemptId } from './comprehension-sync';

export function SourceCompareLab({
  task,
  onSaveAttempt,
  onBack,
}: {
  task: CompareTask;
  onSaveAttempt: (req: CreateComprehensionAttemptRequest) => Promise<'synced' | 'pending'>;
  onBack: () => void;
}) {
  const [citations, setCitations] = useState<Array<{ sourceId: string; anchorId: string }>>([]);
  const [agreementChoice, setAgreementChoice] = useState<number | null>(null);
  const [causalChoice, setCausalChoice] = useState<number | null>(null);
  const [hadMiss, setHadMiss] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedDone, setSavedDone] = useState(false);

  const toggleCitation = (sourceId: string, anchorId: string) => {
    if (savedDone) return;
    setFeedback(null);
    setCitations((prev) => {
      const exists = prev.some((c) => c.sourceId === sourceId && c.anchorId === anchorId);
      return exists
        ? prev.filter((c) => !(c.sourceId === sourceId && c.anchorId === anchorId))
        : [...prev, { sourceId, anchorId }];
    });
  };

  const evaluate = async () => {
    if (agreementChoice === null || causalChoice === null) {
      setFeedback({ ok: false, text: 'Answer both comparison questions first.' });
      return;
    }
    const agreementOk = agreementChoice === task.agreementCorrectIndex;
    const causalOk = causalChoice === task.causalCorrectIndex;
    const citationsOk = task.requiredCitations.every((req) =>
      citations.some((c) => c.sourceId === req.sourceId && c.anchorId === req.anchorId),
    );

    if (!agreementOk || !causalOk) {
      setHadMiss(true);
      setFeedback({
        ok: false,
        text: !agreementOk
          ? 'Re-check what BOTH sources explicitly state together.'
          : 'Look closely at whether Source A isolates cause or merely reports an association/shift.',
      });
      return;
    }
    if (!citationsOk) {
      setHadMiss(true);
      setFeedback({
        ok: false,
        text: 'Your conclusions are right! Now cite one supporting line from EACH source (Source A and Source B) to back them up.',
      });
      return;
    }

    setSaving(true);
    const supportMode = hadMiss ? 'SUPPORTED' : 'INDEPENDENT';
    const status = await onSaveAttempt({
      attemptId: createAttemptId('cmp'),
      activityType: 'COMPARE',
      itemId: task.id,
      itemVersion: task.version,
      band: task.band,
      title: task.title,
      supportMode,
      passed: true,
      scoreLabel: 'Both sources attributed',
      details: { citations, agreementChoice, causalChoice },
    });
    setSaving(false);
    setSavedDone(true);
    setFeedback({ ok: true, text: task.explanation });
    toast.success(
      status === 'synced'
        ? 'Source comparison saved to your profile.'
        : 'Saved locally—will sync when connected.',
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Comprehension Lab
        </Button>
        <span className="label text-primary">{task.band} · Compare Sources</span>
      </div>

      <Panel className="space-y-4">
        <h2 className="font-serif text-2xl text-ink">{task.title}</h2>
        <p className="text-sm text-ink-muted">{task.prompt} Click sentences in each source to cite them.</p>

        {/* Two-column on desktop, stacked on mobile while preserving source labels */}
        <div className="grid gap-px bg-surface-mid lg:grid-cols-2">
          {task.sources.map((src) => (
            <article key={src.id} className="space-y-3 bg-surface-low p-5">
              <header className="border-b border-surface-high pb-3">
                <span className="label text-primary">{src.label}</span>
                <p className="mt-1 text-xs text-ink-subtle">
                  {src.author} · {src.date} · {src.genre}
                </p>
              </header>
              <ul className="space-y-2">
                {src.sentences.map((s) => {
                  const cited = citations.some((c) => c.sourceId === src.id && c.anchorId === s.anchorId);
                  return (
                    <li key={s.anchorId}>
                      <button
                        type="button"
                        aria-pressed={cited}
                        disabled={savedDone}
                        onClick={() => toggleCitation(src.id, s.anchorId)}
                        className={cn(
                          'flex w-full items-start gap-2.5 p-3 text-left font-serif text-lg transition-colors',
                          cited
                            ? 'bg-surface-high text-ink ring-1 ring-primary'
                            : 'bg-surface-lowest text-ink-muted hover:bg-surface-high hover:text-ink',
                        )}
                      >
                        <Quote
                          className={cn('mt-1 size-3.5 shrink-0', cited ? 'text-primary' : 'text-ink-subtle')}
                          aria-hidden
                        />
                        <span>{s.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </article>
          ))}
        </div>

        {citations.length > 0 && (
          <div className="bg-surface-mid px-4 py-2 text-xs text-ink-muted">
            <strong className="text-primary">Cited ({citations.length}):</strong>{' '}
            {citations.map((c) => `${c.sourceId}#${c.anchorId}`).join(', ')}
          </div>
        )}
      </Panel>

      <Panel className="space-y-6">
        <fieldset className="space-y-2">
          <legend className="font-serif text-xl text-ink">1. {task.agreementPrompt}</legend>
          <div className="space-y-2">
            {task.agreementOptions.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={agreementChoice === idx}
                disabled={savedDone}
                onClick={() => {
                  setAgreementChoice(idx);
                  setFeedback(null);
                }}
                className={cn(
                  'block w-full px-4 py-3 text-left text-sm transition-colors',
                  agreementChoice === idx
                    ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                    : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="font-serif text-xl text-ink">2. {task.causalPrompt}</legend>
          <div className="space-y-2">
            {task.causalOptions.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={causalChoice === idx}
                disabled={savedDone}
                onClick={() => {
                  setCausalChoice(idx);
                  setFeedback(null);
                }}
                className={cn(
                  'block w-full px-4 py-3 text-left text-sm transition-colors',
                  causalChoice === idx
                    ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                    : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </fieldset>

        {feedback && (
          <p
            role="status"
            className={cn(
              'px-4 py-3 text-sm',
              feedback.ok ? 'bg-success-container text-success' : 'bg-surface-mid text-ink',
            )}
          >
            {feedback.text}
          </p>
        )}

        {!savedDone ? (
          <Button onClick={() => void evaluate()} loading={saving}>
            <Check className="size-4" aria-hidden />
            Check comparison &amp; citations
          </Button>
        ) : (
          <Button onClick={onBack}>Back to Comprehension Lab</Button>
        )}
      </Panel>
    </div>
  );
}

