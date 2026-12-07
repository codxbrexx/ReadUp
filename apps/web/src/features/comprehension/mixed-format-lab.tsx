'use client';

import type { CreateComprehensionAttemptRequest } from '@readup/types';
import { ArrowLeft, Check } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { Input } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { evaluateExhibitResponse, type ExhibitTask } from './comprehension-data';
import { createAttemptId } from './comprehension-sync';

export function MixedFormatLab({
  task,
  onSaveAttempt,
  onBack,
}: {
  task: ExhibitTask;
  onSaveAttempt: (req: CreateComprehensionAttemptRequest) => Promise<'synced' | 'pending'>;
  onBack: () => void;
}) {
  const [selectedCell, setSelectedCell] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [feedback, setFeedback] = useState<{ passed: boolean; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const res = evaluateExhibitResponse(task, answer, selectedCell);
    setFeedback(res);
    if (!res.passed) {
      setHadWrongAttempt(true);
      return;
    }
    setSaving(true);
    const supportMode = hadWrongAttempt ? 'SUPPORTED' : 'INDEPENDENT';
    const syncRes = await onSaveAttempt({
      attemptId: createAttemptId('exh'),
      activityType: 'EXHIBIT',
      itemId: task.id,
      itemVersion: task.version,
      band: task.band,
      title: task.title,
      supportMode,
      passed: true,
      scoreLabel: answer.trim(),
      details: { answer: answer.trim(), selectedCell },
    });
    setSaving(false);
    toast.success(
      syncRes === 'synced'
        ? 'Table & schedule task saved to your profile.'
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
        <span className="label text-primary">{task.band} · Tables &amp; Schedules</span>
      </div>

      <Panel className="space-y-4">
        <h2 className="font-serif text-2xl text-ink">{task.title}</h2>
        <p className="text-sm text-ink-muted">{task.context}</p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-surface-high">
                {task.columns.map((col) => (
                  <th key={col} scope="col" className="label pb-3 pr-4 text-[0.65rem]">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {task.rows.map((row) => (
                <tr key={row.rowHeader} className="odd:bg-surface-mid">
                  <th scope="row" className="py-3 pr-4 font-semibold text-ink">
                    {row.rowHeader}
                  </th>
                  {row.cells.map((cell) => {
                    const selected = selectedCell === cell.id;
                    return (
                      <td key={cell.id} className="py-2 pr-3">
                        <button
                          type="button"
                          aria-pressed={selected}
                          disabled={Boolean(feedback?.passed)}
                          onClick={() => {
                            setSelectedCell(cell.id);
                            setFeedback(null);
                          }}
                          className={cn(
                            'px-3 py-1.5 font-mono text-sm transition-colors',
                            selected
                              ? 'bg-primary text-on-primary font-semibold'
                              : 'bg-surface-lowest text-ink hover:bg-surface-high',
                          )}
                        >
                          {cell.value}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-ink-subtle">{task.footnote}</p>
      </Panel>

      <Panel className="space-y-4">
        <h3 className="font-serif text-xl text-ink">{task.question}</h3>
        <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="label mb-2 block">Your answer</span>
            <Input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder={task.unitHint}
              disabled={Boolean(feedback?.passed)}
            />
          </label>
          <Button type="submit" disabled={Boolean(feedback?.passed)} loading={saving}>
            <Check className="size-4" aria-hidden />
            Check answer &amp; cell
          </Button>
        </form>

        {feedback && (
          <p
            role="status"
            className={cn(
              'px-4 py-3 text-sm',
              feedback.passed ? 'bg-success-container text-success' : 'bg-surface-mid text-ink',
            )}
          >
            {feedback.message}
          </p>
        )}

        {feedback?.passed && (
          <Button onClick={onBack}>Back to Comprehension Lab</Button>
        )}
      </Panel>
    </div>
  );
}

