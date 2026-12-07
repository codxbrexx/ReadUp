'use client';

import type { Recommendation } from '@readup/reading-engine';
import type { PracticeMode, QuizGrade, ReadingLevel } from '@readup/types';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Check, RotateCcw, Sparkles, TrendingDown, TrendingUp, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { useUpdateProfile } from '@/features/auth/use-profile';
import { api, queryKeys } from '@/lib/api';
import { errorMessage } from '@/lib/api-client';
import { formatDuration } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface ResultView {
  wpm: number;
  comprehension: number;
  effectiveWpm: number;
  activeMs: number;
  grade: QuizGrade;
  mode: PracticeMode;
  recommendation: Recommendation;
  nextLevel: ReadingLevel | null;
}

const MODE_LABEL: Record<PracticeMode, string> = {
  MEASURE: 'Your reading speed',
  PACER: 'Pacer speed',
  FLASH: 'Flash speed',
  SCROLL: 'Auto-scroll speed',
};

function verdict(comprehension: number): { text: string; tone: string } {
  if (comprehension >= 80) return { text: 'Strong understanding', tone: 'text-success' };
  if (comprehension >= 60) return { text: 'Good, with gaps', tone: 'text-primary' };
  return { text: 'Too fast to follow', tone: 'text-error' };
}

function RecommendationCard({ recommendation, nextLevel }: { recommendation: Recommendation; nextLevel: ReadingLevel | null }) {
  const update = useUpdateProfile();
  const [applied, setApplied] = useState(false);
  const actionable = recommendation.type !== 'KEEP_GOING';
  const Icon = recommendation.type === 'SLOW_DOWN' ? TrendingDown : recommendation.type === 'LEVEL_UP' ? Sparkles : TrendingUp;

  const apply = () =>
    update.mutate(
      { targetWpm: recommendation.targetWpm, ...(nextLevel ? { levelSlug: nextLevel.slug } : {}) },
      {
        onSuccess: () => {
          setApplied(true);
          toast.success(nextLevel ? `Welcome to ${nextLevel.name}.` : `Training pace set to ${recommendation.targetWpm} WPM.`);
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    );

  return (
    <section aria-labelledby="next-step" className="ambient-glow flex flex-col gap-4 rounded-xl bg-surface-low p-6 md:flex-row md:items-center md:justify-between">
      <div className="flex gap-4">
        <Icon className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
        <div className="flex flex-col gap-1">
          <h2 id="next-step" className="label text-primary">
            Your next step
          </h2>
          <p className="text-base leading-relaxed text-ink">{recommendation.message}</p>
        </div>
      </div>
      {actionable && (
        <Button onClick={apply} loading={update.isPending} disabled={applied} variant={applied ? 'secondary' : 'primary'} className="shrink-0">
          {applied ? <Check className="size-4" aria-hidden /> : null}
          {applied ? 'Applied' : nextLevel ? `Move to ${nextLevel.name}` : `Set ${recommendation.targetWpm} WPM`}
        </Button>
      )}
    </section>
  );
}

export function ResultStep({ result, onPracticeAgain }: { result: ResultView; onPracticeAgain: () => void }) {
  const { text, tone } = verdict(result.comprehension);
  const recommended = useQuery({ queryKey: queryKeys.recommended, queryFn: api.recommended });
  const nextHref = recommended.data?.passage ? `/practice/${recommended.data.passage.id}` : '/library';

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
      <header className="flex flex-col gap-3">
        <span className="label text-primary">Session complete · {formatDuration(result.activeMs)} of reading</span>
        <h1 className={cn('font-serif text-4xl md:text-5xl', tone)}>{text}</h1>
      </header>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: MODE_LABEL[result.mode], value: result.wpm, unit: 'WPM' },
          { label: 'Comprehension', value: `${result.comprehension}%`, unit: `${result.grade.correctCount}/${result.grade.totalQuestions} correct` },
          { label: 'Effective reading rate', value: result.effectiveWpm, unit: 'words understood / min', accent: true },
        ].map((metric) => (
          <div
            key={metric.label}
            className={cn(
              'flex flex-col gap-3 rounded-xl border p-6 shadow-[0_1px_2px_rgba(20,25,35,0.03)]',
              metric.accent ? 'border-primary/35 bg-primary/[0.04]' : 'border-outline/85 bg-surface-low',
            )}
          >
            <dt className="label">{metric.label}</dt>
            <dd className="flex flex-col gap-1">
              <span className={cn('font-serif text-6xl leading-none', metric.accent ? 'text-primary' : 'text-ink')}>{metric.value}</span>
              <span className="text-xs text-ink-subtle">{metric.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      <RecommendationCard recommendation={result.recommendation} nextLevel={result.nextLevel} />

      <section aria-labelledby="review-title" className="flex flex-col gap-4">
        <h2 id="review-title" className="font-serif text-3xl text-ink">
          Review your answers
        </h2>
        <ol className="flex flex-col gap-3">
          {result.grade.answers.map((answer, i) => (
            <li key={answer.questionId} className="flex flex-col gap-3 rounded-xl border border-outline/85 bg-surface-low p-5">
              <div className="flex items-start gap-3">
                {answer.correct ? (
                  <Check className="mt-1 size-4 shrink-0 text-success" aria-label="Correct" />
                ) : (
                  <X className="mt-1 size-4 shrink-0 text-error" aria-label="Incorrect" />
                )}
                <p className="text-base text-ink">
                  <span className="text-ink-subtle">{i + 1}. </span>
                  {answer.prompt}
                </p>
              </div>
              <div className="flex flex-col gap-1 pl-7 text-sm">
                {!answer.correct && (
                  <p className="text-error">
                    Your answer: <span className="text-ink">{answer.options[answer.selectedIndex]}</span>
                  </p>
                )}
                <p className="text-success">
                  Correct answer: <span className="text-ink">{answer.options[answer.correctIndex]}</span>
                </p>
                {answer.explanation && <p className="mt-1 leading-relaxed text-ink-muted">{answer.explanation}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href={nextHref} size="lg">
          Next recommended passage
          <ArrowRight className="size-4" aria-hidden />
        </ButtonLink>
        <Button variant="secondary" size="lg" onClick={onPracticeAgain}>
          <RotateCcw className="size-4" aria-hidden />
          Read this again
        </Button>
      </div>
    </div>
  );
}
