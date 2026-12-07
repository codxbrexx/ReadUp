'use client';

import { clampTargetWpm, DEFAULT_TARGET_WPM, segmentText } from '@readup/reading-engine';
import type { GlossaryEntry, PracticeMode, StartedSession, QuizAnswer } from '@readup/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, Pause, Play } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/data';
import { EmptyState, ErrorState, PageSpinner } from '@/components/ui/feedback';
import { useIdentity } from '@/features/auth/auth-store';
import { useProfile } from '@/features/auth/use-profile';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { api, queryKeys } from '@/lib/api';
import { ApiError, errorMessage } from '@/lib/api-client';
import { formatClock } from '@/lib/format';
import { cn } from '@/lib/utils';
import { QuizStep } from './quiz-step';
import { FlashText, MeasureText, PacerText, ScrollText } from './reader-views';
import {
  FONT_FAMILY_CLASSES,
  FONT_SIZE_CLASSES,
  LINE_SPACING_CLASSES,
  useReaderPreferences,
} from './reader-preferences';
import { type ResultView, ResultStep } from './result-step';
import { SetupStep, WpmControl } from './setup-step';
import { usePacer } from './use-pacer';
import { useReadingClock } from './use-reading-clock';
import { WordPanel } from './word-panel';

type Phase = 'setup' | 'reading' | 'quiz' | 'result';

const isInteractive = (target: EventTarget | null) =>
  target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(target.tagName);

export function PracticeScreen({ passageId: routeId }: { passageId: string }) {
  const pathname = usePathname();
  const passageId = routeId === '_' ? (pathname?.split('/').filter(Boolean).at(-1) ?? routeId) : routeId;
  const queryClient = useQueryClient();
  const identity = useIdentity();
  const { data: profile } = useProfile();
  const prefs = useReaderPreferences();
  const reducedMotion = usePrefersReducedMotion();

  const passage = useQuery({ queryKey: queryKeys.passage(passageId), queryFn: () => api.passage(passageId) });
  const [phase, setPhase] = useState<Phase>('setup');
  const [material, setMaterial] = useState<StartedSession | null>(null);
  const questions = useQuery({
    queryKey: [...queryKeys.questions(passageId), material?.id],
    queryFn: () => material?.questions ?? api.questions(passageId),
    enabled: phase !== 'setup',
    staleTime: Infinity,
  });

  const segmented = useMemo(() => (passage.data ? segmentText(material?.readingText ?? passage.data.content) : null), [passage.data, material]);
  const clock = useReadingClock();
  const [sessionWpm, setSessionWpm] = useState<number | null>(null);
  const targetWpm = sessionWpm ?? profile?.targetWpm ?? DEFAULT_TARGET_WPM;
  const mode: PracticeMode = prefs.mode;

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [activeMs, setActiveMs] = useState(0);
  const [selectedWord, setSelectedWord] = useState<GlossaryEntry | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<ResultView | null>(null);
  const [scrollPercent, setScrollPercent] = useState(0);

  const finishReading = useCallback(() => {
    setActiveMs(clock.stop());
    setSelectedWord(null);
    setPhase('quiz');
    window.scrollTo({ top: 0 });
  }, [clock]);

  const pacer = usePacer({
    tokenCount: segmented?.tokens.length ?? 0,
    chunkSize: prefs.chunkSize,
    wpm: targetWpm,
    running: phase === 'reading' && clock.running && mode !== 'MEASURE' && mode !== 'SCROLL',
    onFinish: finishReading,
  });

  const changeWpm = (wpm: number) => setSessionWpm(clampTargetWpm(wpm));

  const begin = async () => {
    setSubmitError(null);
    setResult(null);
    setScrollPercent(0);
    setStarting(true);
    try {
      const session = await api.startSession({
        passageId,
        mode,
        targetWpm: mode === 'MEASURE' ? undefined : targetWpm,
      });
      setMaterial(session);
      setSessionId(session.id);
    } catch (error) {
      toast.error(errorMessage(error));
      return;
    } finally {
      setStarting(false);
    }
    clock.reset();
    pacer.restart();
    setPhase('reading');
    clock.start();
  };

  const restart = () => {
    clock.reset();
    pacer.restart();
    setScrollPercent(0);
    setMaterial(null);
    setSessionId(null);
    setResult(null);
    setSubmitError(null);
    setPhase('setup');
    window.scrollTo({ top: 0 });
  };

  const submit = async (answers: QuizAnswer[]) => {
    if (!sessionId) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const outcome = await api.completeSession(sessionId, { activeDurationMs: Math.round(activeMs), answers });
      setResult({
        wpm: outcome.session.wpm ?? 0,
        comprehension: outcome.grade.comprehension,
        effectiveWpm: outcome.session.effectiveWpm ?? 0,
        activeMs,
        grade: outcome.grade,
        mode,
        recommendation: outcome.recommendation,
        nextLevel: outcome.nextLevel,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.progress });
      void queryClient.invalidateQueries({ queryKey: queryKeys.recommended });
      void queryClient.invalidateQueries({ queryKey: ['sessions'] });
      setPhase('result');
      window.scrollTo({ top: 0 });
    } catch (error) {
      setSubmitError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const togglePause = () => (clock.running ? clock.pause() : clock.start());

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (phase !== 'reading' || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') {
      clock.pause();
    } else if (event.key === ' ' && !isInteractive(event.target)) {
      event.preventDefault();
      togglePause();
    } else if (mode !== 'MEASURE' && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      if (event.target instanceof HTMLInputElement) return;
      event.preventDefault();
      changeWpm(targetWpm + (event.key === 'ArrowUp' ? 10 : -10));
    }
  });

  const onVisibility = useEffectEvent(() => {
    if (document.hidden && phase === 'reading' && clock.running) clock.pause();
  });

  const onBeforeUnload = useEffectEvent((event: BeforeUnloadEvent) => {
    if (phase === 'reading' || phase === 'quiz') event.preventDefault();
  });

  useEffect(() => {
    const keyListener = (event: KeyboardEvent) => onKey(event);
    const visibilityListener = () => onVisibility();
    const unloadListener = (event: BeforeUnloadEvent) => onBeforeUnload(event);
    window.addEventListener('keydown', keyListener);
    document.addEventListener('visibilitychange', visibilityListener);
    window.addEventListener('beforeunload', unloadListener);
    return () => {
      window.removeEventListener('keydown', keyListener);
      document.removeEventListener('visibilitychange', visibilityListener);
      window.removeEventListener('beforeunload', unloadListener);
    };
  }, []);

  if (identity.status === 'error') {
    return <ErrorState error={new Error(identity.error ?? undefined)} onRetry={() => window.location.reload()} />;
  }
  if (passage.isPending) return <PageSpinner label="Opening passage" />;
  if (passage.isError) {
    return passage.error instanceof ApiError && passage.error.status === 404 ? (
      <EmptyState title="Passage not found" action={<ButtonLink href="/library" variant="secondary">Browse the library</ButtonLink>}>
        It may have been unpublished or the link is incorrect.
      </EmptyState>
    ) : (
      <ErrorState error={passage.error} onRetry={() => void passage.refetch()} />
    );
  }
  if (!segmented) return null;

  const fontClass = cn(
    FONT_SIZE_CLASSES[prefs.fontSize],
    FONT_FAMILY_CLASSES[prefs.fontFamily],
    LINE_SPACING_CLASSES[prefs.lineSpacing],
  );
  const paused = phase === 'reading' && !clock.running;
  const showPauseOverlay = paused && !selectedWord;

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <header className="sticky top-0 z-20 border-b border-outline/80 bg-surface-low/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
          <Link href="/library" className="label flex items-center gap-2 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden />
            Library
          </Link>
          <span className="hidden truncate font-serif text-lg text-ink-muted sm:block">{passage.data.title}</span>
          <span className="font-serif text-2xl tabular-nums text-ink" aria-label="Reading time">
            {phase === 'reading' || phase === 'quiz' ? formatClock(phase === 'reading' ? clock.displayMs : activeMs) : ''}
          </span>
        </div>
        {phase === 'reading' && mode !== 'MEASURE' && (
          <ProgressBar value={mode === 'SCROLL' ? scrollPercent : pacer.percent} label="Passage progress" />
        )}
      </header>

      <main id="main" className={cn('mx-auto w-full max-w-6xl flex-1 px-4 md:px-8', phase === 'reading' ? 'pb-48 pt-12' : 'py-12')}>
        {phase === 'setup' && (
          <SetupStep
            passage={passage.data}
            mode={mode}
            onModeChange={prefs.setMode}
            targetWpm={targetWpm}
            onTargetWpmChange={changeWpm}
            chunkSize={prefs.chunkSize}
            onChunkSizeChange={prefs.setChunkSize}
            fontSize={prefs.fontSize}
            onFontSizeChange={prefs.setFontSize}
            fontFamily={prefs.fontFamily}
            onFontFamilyChange={prefs.setFontFamily}
            lineSpacing={prefs.lineSpacing}
            onLineSpacingChange={prefs.setLineSpacing}
            starting={starting || identity.status !== 'ready'}
            onStart={() => void begin()}
          />
        )}

        {phase === 'reading' && (
          <div className="relative">
            <div aria-hidden={showPauseOverlay} className={cn('transition-[filter]', showPauseOverlay && 'pointer-events-none select-none blur-md')}>
              {mode === 'MEASURE' && (
                <MeasureText
                  segmented={segmented}
                  glossary={passage.data.glossary}
                  fontClass={fontClass}
                  selectedWord={selectedWord?.word ?? null}
                  onSelectWord={setSelectedWord}
                />
              )}
              {mode === 'PACER' && (
                <PacerText segmented={segmented} start={pacer.start} end={pacer.end} fontClass={fontClass} reducedMotion={reducedMotion} />
              )}
              {mode === 'FLASH' && (
                <FlashText
                  tokens={segmented.tokens}
                  start={pacer.start}
                  end={pacer.end}
                  fontClass={FONT_FAMILY_CLASSES[prefs.fontFamily]}
                />
              )}
              {mode === 'SCROLL' && (
                <ScrollText
                  segmented={segmented}
                  glossary={passage.data.glossary}
                  fontClass={fontClass}
                  wpm={targetWpm}
                  running={phase === 'reading' && clock.running}
                  onFinish={finishReading}
                  onProgress={setScrollPercent}
                  selectedWord={selectedWord?.word ?? null}
                  onSelectWord={(entry) => {
                    clock.pause();
                    setSelectedWord(entry);
                  }}
                />
              )}
            </div>
            {showPauseOverlay && (
              <div className="absolute inset-0 flex items-start justify-center pt-24">
                <div className="ambient-glow flex flex-col items-center gap-4 rounded-2xl bg-surface-low/95 p-8 text-center backdrop-blur-md">
                  <span className="label text-primary">Paused</span>
                  <p className="max-w-xs text-sm text-ink-muted">The clock is stopped and the text is hidden until you resume.</p>
                  <Button onClick={clock.start} autoFocus>
                    <Play className="size-4" aria-hidden />
                    Resume
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {phase === 'quiz' &&
          (questions.isPending ? (
            <PageSpinner label="Loading questions" />
          ) : questions.isError ? (
            <ErrorState error={questions.error} onRetry={() => void questions.refetch()} />
          ) : (
            <div className="flex flex-col items-center gap-6">
              <QuizStep questions={questions.data} submitting={submitting} error={submitError} onSubmit={(answers) => void submit(answers)} />
              {submitError && (
                <Button variant="ghost" size="sm" onClick={restart}>
                  Read the passage again
                </Button>
              )}
            </div>
          ))}

        {phase === 'result' && result && <ResultStep result={result} onPracticeAgain={restart} />}
      </main>

      {phase === 'reading' && (
        <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-outline/80 bg-surface-low/95 shadow-[0_-6px_24px_rgba(20,25,35,0.06)] backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
            <div className="flex items-center gap-3">
              <Button variant="secondary" onClick={togglePause} aria-label={clock.running ? 'Pause' : 'Resume'}>
                {clock.running ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                {clock.running ? 'Pause' : 'Resume'}
              </Button>
              {(mode === 'MEASURE' || mode === 'SCROLL') && (
                <span className="hidden text-xs text-ink-subtle md:inline">Tap an underlined word for its meaning.</span>
              )}
            </div>
            {mode !== 'MEASURE' && <WpmControl value={targetWpm} onChange={changeWpm} compact />}
            <Button onClick={finishReading}>
              <Check className="size-4" aria-hidden />
              {mode === 'MEASURE' ? 'I have finished' : 'Finish now'}
            </Button>
          </div>
        </footer>
      )}

      {phase === 'reading' && selectedWord && (
        <WordPanel entry={selectedWord} passageId={passageId} onClose={() => setSelectedWord(null)} />
      )}
    </div>
  );
}
