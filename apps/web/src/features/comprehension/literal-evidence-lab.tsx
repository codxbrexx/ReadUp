'use client';

import type { CreateComprehensionAttemptRequest } from '@readup/types';
import { ArrowLeft, Check, Eye, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { cn } from '@/lib/utils';
import { evaluateLiteralResponse, type LiteralEvidenceTask } from './comprehension-data';

export function LiteralEvidenceLab({
  task,
  onSaveAttempt,
  onBack,
}: {
  task: LiteralEvidenceTask;
  onSaveAttempt: (payload: CreateComprehensionAttemptRequest) => void;
  onBack: () => void;
}) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [checkedCount, setCheckedCount] = useState(0);
  const [feedback, setFeedback] = useState<{ answerOk: boolean; evidenceOk: boolean; message: string } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleSentence = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleCheck = () => {
    const res = evaluateLiteralResponse(task, selectedOption, typedAnswer, selectedIds);
    setCheckedCount((c) => c + 1);
    setFeedback(res);
  };

  const saveAttempt = () => {
    const res = feedback ?? evaluateLiteralResponse(task, selectedOption, typedAnswer, selectedIds);
    const supportMode = checkedCount > 1 || revealed ? 'SUPPORTED' : 'INDEPENDENT';
    onSaveAttempt({
      attemptId: `lit-${task.id}-${Date.now()}`,
      activityType: 'LITERAL',
      itemId: task.id,
      itemVersion: task.version,
      band: task.band,
      title: task.title,
      supportMode,
      passed: res.answerOk && res.evidenceOk,
      scoreLabel:
        res.answerOk && res.evidenceOk
          ? supportMode === 'INDEPENDENT'
            ? 'Answer & evidence verified cleanly'
            : 'Answer & evidence verified with reread cues'
          : res.answerOk
            ? 'Answer credited; needs stronger line'
            : 'In progress',
      details: { selectedIds, checkedCount },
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
        <span className="label text-primary">{task.band} · Literal &amp; Evidence (5.2)</span>
      </div>

      <Panel className="space-y-5">
        <div>
          <h2 className="font-serif text-3xl text-ink">{task.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Click one or more sentence cards below to select the evidence supporting your answer.
          </p>
        </div>

        <div className="space-y-2">
          {task.sentences.map((s) => {
            const active = selectedIds.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSentence(s.id)}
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

        <fieldset className="space-y-3 border-t border-surface-high pt-4">
          <legend className="font-serif text-xl text-ink">{task.question}</legend>
          <div className="space-y-2">
            {task.answerOptions.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={selectedOption === idx}
                onClick={() => setSelectedOption(idx)}
                className={cn(
                  'block w-full px-4 py-3 text-left text-sm transition-colors',
                  selectedOption === idx
                    ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                    : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                )}
              >
                {opt}
              </button>
            ))}
          </div>

          <label className="block space-y-1">
            <span className="text-xs text-ink-subtle">Or type a short answer directly (optional)</span>
            <input
              type="text"
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              placeholder="Type your exact short answer..."
              className="w-full rounded-lg border border-outline bg-surface-low px-3.5 py-2.5 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </label>
        </fieldset>

        {feedback && (
          <div
            role="status"
            className={cn(
              'p-4 text-sm',
              feedback.answerOk && feedback.evidenceOk
                ? 'bg-success/10 text-success'
                : 'bg-surface-mid text-ink',
            )}
          >
            <p className="font-medium">{feedback.message}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-ink-muted">
              <span>Answer: {feedback.answerOk ? 'Correct' : 'Needs check'}</span>
              <span>Supporting line(s): {feedback.evidenceOk ? 'Strong match' : 'Pick supporting line(s)'}</span>
            </div>
          </div>
        )}

        {revealed && (
          <div className="space-y-2 bg-surface-mid p-4 text-sm">
            <span className="label text-primary">Accepted evidence &amp; rationale</span>
            <p className="text-ink">{task.explanation}</p>
            <p className="text-xs text-ink-muted">
              Accepted sentence sets: {task.acceptedEvidenceSets.map((set) => set.join('+').toUpperCase()).join(' or ')}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={handleCheck} disabled={selectedOption === null && !typedAnswer.trim()}>
            <HelpCircle className="size-4" aria-hidden />
            Check answer &amp; evidence
          </Button>
          {!revealed && (
            <Button variant="ghost" onClick={() => setRevealed(true)}>
              <Eye className="size-4" aria-hidden />
              Compare all accepted evidence
            </Button>
          )}
          {!saved ? (
            <Button
              onClick={saveAttempt}
              disabled={!feedback || !(feedback.answerOk && feedback.evidenceOk)}
            >
              <Check className="size-4" aria-hidden />
              Save literal check
            </Button>
          ) : (
            <Button onClick={onBack}>Back to Comprehension Lab</Button>
          )}
        </div>
      </Panel>
    </div>
  );
}

