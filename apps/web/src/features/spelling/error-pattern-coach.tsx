'use client';

import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { Input } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { type ErrorPatternLesson, evaluateSpellingAttempt } from './spelling-data';
import { useSpellingStore } from './spelling-store';

export function ErrorPatternCoach({
  lesson,
  observedWordIds,
  onBack,
}: {
  lesson: ErrorPatternLesson;
  observedWordIds: string[];
  onBack: () => void;
}) {
  const variety = useSpellingStore((s) => s.variety);
  const completeErrorPattern = useSpellingStore((s) => s.completeErrorPattern);
  const recordPracticeOutcome = useSpellingStore((s) => s.recordPracticeOutcome);

  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [missed, setMissed] = useState(false);
  const [solved, setSolved] = useState(false);

  const submitTransfer = (e: FormEvent) => {
    e.preventDefault();
    if (solved) return;
    const evalResult = evaluateSpellingAttempt(input, lesson.transfer, variety);
    setFeedback({ ok: evalResult.correct, text: evalResult.feedback });
    if (evalResult.correct) {
      setSolved(true);
      completeErrorPattern(lesson.tag);
      recordPracticeOutcome(`errpat-${lesson.tag}-${Date.now()}`, missed ? 'repair' : 'first-try');
    } else if (evalResult.normalizedInput.length > 0) {
      setMissed(true);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeft className="size-4" aria-hidden />
        Spelling Studio
      </Button>

      <Panel className="space-y-5">
        <div className="space-y-2">
          <span className="label flex items-center gap-1.5 text-primary">
            <Sparkles className="size-3.5" aria-hidden />
            Targeted pattern repair (observed across {observedWordIds.length} distinct words)
          </span>
          <h2 className="font-serif text-3xl text-ink">{lesson.title}</h2>
          <p className="text-sm leading-relaxed text-ink-muted">{lesson.explanation}</p>
        </div>

        <div className="grid gap-px bg-surface-mid sm:grid-cols-2">
          {lesson.workedExamples.map((ex) => (
            <div key={ex.base} className="bg-surface-mid p-4 text-sm">
              <span className="label text-[0.65rem] text-primary">Worked comparison ({ex.base})</span>
              <p className="mt-1 font-serif text-xl text-ink">
                <span className="line-through text-ink-subtle mr-2">{ex.wrong}</span>
                <span className="text-primary">→</span> {ex.right}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-4 border-t border-surface-high pt-4">
          <span className="label text-primary">Fresh unseen transfer word</span>
          <p className="font-serif text-2xl text-ink">{lesson.transfer.prompt}</p>

          <form onSubmit={submitTransfer} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1">
              <span className="label mb-2 block">Apply the rule</span>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type the unseen word..."
                autoComplete="off"
                spellCheck={false}
                disabled={solved}
                className="font-serif text-xl"
              />
            </label>
            <Button type="submit" disabled={solved}>
              <Check className="size-4" aria-hidden />
              Check transfer
            </Button>
          </form>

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

          {solved && (
            <Button onClick={onBack}>Back to Spelling Studio</Button>
          )}
        </div>
      </Panel>
    </div>
  );
}

