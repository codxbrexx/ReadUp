'use client';

import type { CreateComprehensionAttemptRequest } from '@readup/types';
import { ArrowDown, ArrowLeft, ArrowUp, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { Textarea } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { type SequenceTask, validateSequenceOrder } from './comprehension-data';
import { createAttemptId } from './comprehension-sync';

export function SequenceLab({
  task,
  onSaveAttempt,
  onBack,
}: {
  task: SequenceTask;
  onSaveAttempt: (req: CreateComprehensionAttemptRequest) => Promise<'synced' | 'pending'>;
  onBack: () => void;
}) {
  const [order, setOrder] = useState<string[]>(() => task.events.map((e) => e.id));
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [stage, setStage] = useState<'order' | 'retell' | 'done'>('order');
  const [retellDraft, setRetellDraft] = useState('');
  const [checkedItems, setCheckedItems] = useState<boolean[]>(() => task.retellChecklist.map(() => false));
  const [saving, setSaving] = useState(false);

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target]!, next[index]!];
    setOrder(next);
    setFeedback(null);
  };

  const checkOrder = () => {
    const res = validateSequenceOrder(task, order);
    if (res.valid) {
      setFeedback({ ok: true, text: 'Order verified! Now retell what happened in your own words.' });
      setStage('retell');
    } else {
      setHadWrongAttempt(true);
      setFeedback({ ok: false, text: res.message });
    }
  };

  const canSaveRetell = retellDraft.trim().length > 0 && checkedItems.every(Boolean);

  const finishRetell = async () => {
    if (!canSaveRetell) return;
    setSaving(true);
    const supportMode = hadWrongAttempt ? 'SUPPORTED' : 'INDEPENDENT';
    const result = await onSaveAttempt({
      attemptId: createAttemptId('seq'),
      activityType: 'SEQUENCE',
      itemId: task.id,
      itemVersion: task.version,
      band: task.band,
      title: task.title,
      supportMode,
      passed: true,
      scoreLabel: hadWrongAttempt ? 'Verified after clue check' : 'Verified on first check',
      details: { order, retellLength: retellDraft.trim().length, checklistConfirmed: checkedItems.every(Boolean) },
    });
    setSaving(false);
    setStage('done');
    toast.success(
      result === 'synced'
        ? 'Sequence & retell saved to your profile.'
        : 'Saved locally—will sync when connected.',
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Comprehension Lab
        </Button>
        <span className="label text-primary">{task.band} · Sequencing &amp; Retelling</span>
      </div>

      <Panel className="space-y-4">
        <h2 className="font-serif text-2xl text-ink">{task.title}</h2>
        <p className="text-xs text-primary">{task.chronologyNote}</p>
        <p className="bg-surface-lowest p-5 font-serif text-xl leading-relaxed text-ink">{task.passage}</p>
      </Panel>

      {stage === 'order' && (
        <Panel className="space-y-4">
          <span className="label block">Arrange the events with Move earlier / Move later</span>
          <ol className="space-y-2">
            {order.map((id, idx) => {
              const ev = task.events.find((e) => e.id === id)!;
              return (
                <li
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-surface-mid p-4"
                >
                  <span className="font-serif text-lg text-ink">
                    <span className="mr-2 font-mono text-xs text-ink-subtle">{idx + 1}.</span>
                    {ev.label}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={idx === 0}
                      aria-label={`Move ${ev.label} earlier`}
                      onClick={() => move(idx, -1)}
                    >
                      <ArrowUp className="size-3.5" aria-hidden />
                      Earlier
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={idx === order.length - 1}
                      aria-label={`Move ${ev.label} later`}
                      onClick={() => move(idx, 1)}
                    >
                      <ArrowDown className="size-3.5" aria-hidden />
                      Later
                    </Button>
                  </div>
                </li>
              );
            })}
          </ol>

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

          <Button onClick={checkOrder}>
            <Check className="size-4" aria-hidden />
            Check order
          </Button>
        </Panel>
      )}

      {stage === 'retell' && (
        <Panel className="space-y-5">
          <span className="label text-success">{feedback?.text}</span>
          <label className="block space-y-2">
            <span className="label block">Retell in your own words (paraphrasing is encouraged)</span>
            <Textarea
              rows={3}
              value={retellDraft}
              onChange={(e) => setRetellDraft(e.target.value)}
              placeholder="Explain what happened from start to finish..."
            />
          </label>

          <div className="space-y-3 bg-surface-mid p-4">
            <span className="label text-primary">Model retell for self-check</span>
            <p className="font-serif text-lg text-ink">{task.modelRetell}</p>
            <div className="space-y-2 pt-2">
              {task.retellChecklist.map((criterion, idx) => (
                <label key={criterion} className="flex items-start gap-3 text-sm text-ink-muted">
                  <input
                    type="checkbox"
                    checked={checkedItems[idx] ?? false}
                    onChange={(e) =>
                      setCheckedItems((prev) => prev.map((v, i) => (i === idx ? e.target.checked : v)))
                    }
                    className="mt-1"
                  />
                  <span>{criterion}</span>
                </label>
              ))}
            </div>
          </div>

          <Button onClick={() => void finishRetell()} disabled={!canSaveRetell} loading={saving}>
            Save sequence &amp; retell
          </Button>
        </Panel>
      )}

      {stage === 'done' && (
        <Panel className="space-y-4">
          <span className="label text-success">Sequence &amp; retell recorded</span>
          <p className="text-sm text-ink-muted">
            Support classification: <strong className="text-ink">{hadWrongAttempt ? 'Supported' : 'Independent'}</strong>.
          </p>
          <Button onClick={onBack}>Back to Comprehension Lab</Button>
        </Panel>
      )}
    </div>
  );
}

