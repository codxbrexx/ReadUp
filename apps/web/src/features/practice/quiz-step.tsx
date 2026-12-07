'use client';

import type { QuizAnswer, QuizQuestion } from '@readup/types';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useEffect, useEffectEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Kbd, ProgressBar } from '@/components/ui/data';
import { cn } from '@/lib/utils';

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) && (target as HTMLInputElement).type !== 'radio';

export function QuizStep({
  questions,
  submitting,
  error,
  onSubmit,
}: {
  questions: QuizQuestion[];
  submitting: boolean;
  error: string | null;
  onSubmit: (answers: QuizAnswer[]) => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const question = questions[index];
  const answered = Object.keys(answers).length;
  const complete = answered === questions.length;
  const last = index === questions.length - 1;

  const choose = (optionIndex: number) => {
    if (!question || optionIndex >= question.options.length) return;
    setAnswers((current) => ({ ...current, [question.id]: optionIndex }));
  };

  const submit = () =>
    onSubmit(questions.map((q) => ({ questionId: q.id, selectedIndex: answers[q.id] ?? -1 })));

  // Number keys choose an option; Enter moves on.
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (isTyping(event.target) || event.metaKey || event.ctrlKey || event.altKey) return;
    const digit = Number(event.key);
    if (Number.isInteger(digit) && digit >= 1 && digit <= 4) {
      choose(digit - 1);
    } else if (event.key === 'Enter' && question && answers[question.id] !== undefined && !(event.target instanceof HTMLButtonElement)) {
      if (!last) setIndex((i) => i + 1);
      else if (complete && !submitting) submit();
    }
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  if (!question) return null;

  return (
    <section aria-labelledby="quiz-title" className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h1 id="quiz-title" className="label text-primary">
            Comprehension check
          </h1>
          <span className="label">
            Question {index + 1} of {questions.length}
          </span>
        </div>
        <ProgressBar value={answered} max={questions.length} label="Questions answered" />
      </div>

      <fieldset key={question.id} className="flex flex-col gap-6">
        <legend className="mb-6 font-serif text-3xl leading-snug text-ink">{question.prompt}</legend>
        <div className="flex flex-col gap-2">
          {question.options.map((option, optionIndex) => {
            const checked = answers[question.id] === optionIndex;
            const inputId = `${question.id}-${optionIndex}`;
            return (
              <label
                key={inputId}
                htmlFor={inputId}
                className={cn(
                  'flex items-center gap-4 rounded-xl border px-5 py-4 transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary',
                  checked
                    ? 'border-primary bg-primary/[0.05] text-ink ring-1 ring-primary/25'
                    : 'border-outline/85 bg-surface-low text-ink-muted hover:border-ink-subtle/60 hover:bg-surface-mid/60 hover:text-ink',
                )}
              >
                <input
                  id={inputId}
                  type="radio"
                  name={question.id}
                  className="sr-only"
                  checked={checked}
                  onChange={() => choose(optionIndex)}
                />
                <Kbd>{optionIndex + 1}</Kbd>
                <span className="text-base">{option}</span>
                {checked && <Check className="ml-auto size-4 text-primary" aria-hidden />}
              </label>
            );
          })}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="rounded-xl border border-error/30 bg-error-container px-4 py-3 text-sm text-error">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-4">
        <Button variant="secondary" disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
          <ArrowLeft className="size-4" aria-hidden />
          Previous
        </Button>
        {last ? (
          <Button onClick={submit} disabled={!complete} loading={submitting}>
            Submit answers
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setIndex((i) => i + 1)} disabled={answers[question.id] === undefined}>
            Next
            <ArrowRight className="size-4" aria-hidden />
          </Button>
        )}
      </div>
      <p className="text-center text-xs text-ink-subtle">
        Choose with <Kbd>1</Kbd> to <Kbd>{question.options.length}</Kbd>, then press <Kbd>Enter</Kbd>.
      </p>
    </section>
  );
}
