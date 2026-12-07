'use client';

import { ArrowLeft, ArrowRight, BookmarkPlus, Check, Eye, HelpCircle, Volume2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { Input } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { speakEnglish } from './speak';
import { classifySpellingErrorPattern, evaluateSpellingAttempt, type PatternPack } from './spelling-data';
import { useSpellingStore } from './spelling-store';

export function PatternDictationExercise({
  pack,
  onBack,
}: {
  pack: PatternPack;
  onBack: () => void;
}) {
  const variety = useSpellingStore((s) => s.variety);
  const recordPracticeOutcome = useSpellingStore((s) => s.recordPracticeOutcome);
  const markCompleted = useSpellingStore((s) => s.markCompleted);
  const saveToNotebook = useSpellingStore((s) => s.saveToNotebook);
  const recordPatternMiss = useSpellingStore((s) => s.recordPatternMiss);

  const items = [...pack.practice, pack.transfer];
  const [stepIndex, setStepIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [input, setInput] = useState('');
  const [missedThisItem, setMissedThisItem] = useState(false);
  const [assistedThisItem, setAssistedThisItem] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [revealedWord, setRevealedWord] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [solved, setSolved] = useState(false);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [firstTries, setFirstTries] = useState(0);
  const [repairs, setRepairs] = useState(0);
  const [savedWords, setSavedWords] = useState<string[]>([]);
  const [attemptSeq, setAttemptSeq] = useState(1);

  const current = items[stepIndex];
  const isTransfer = stepIndex === items.length - 1;

  if (!current || done) {
    return (
      <Panel className="mx-auto flex max-w-2xl flex-col gap-6">
        <span className="label text-success">Pattern pack complete</span>
        <h2 className="font-serif text-3xl text-ink">{pack.title}</h2>
        <p className="text-sm text-ink-muted">
          You practised {pack.practice.length} guided targets and completed the unseen transfer word (
          <strong className="text-ink">{variety === 'UK' ? pack.transfer.targetUK : pack.transfer.targetUS}</strong>).
        </p>
        <div className="grid grid-cols-2 gap-px bg-surface-mid">
          <div className="bg-surface-low p-4">
            <span className="label block">Independent first tries</span>
            <span className="font-serif text-3xl text-ink">{firstTries}</span>
          </div>
          <div className="bg-surface-low p-4">
            <span className="label block">Supported repairs</span>
            <span className="font-serif text-3xl text-ink">{repairs}</span>
          </div>
        </div>
        <div>
          <Button onClick={onBack}>Back to Spelling Studio</Button>
        </div>
      </Panel>
    );
  }

  const preferredWord = variety === 'UK' ? current.targetUK : current.targetUS;
  const fullSentence = current.prompt.replace('___', preferredWord);

  const playPrompt = (slow = false) => {
    const err = speakEnglish(fullSentence, slow ? 0.72 : 0.92, (asyncErr) => setAudioNote(asyncErr));
    setAudioNote(err);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (solved) return;
    const evaluation = evaluateSpellingAttempt(input, current, variety);
    setStatus({ ok: evaluation.correct, text: evaluation.feedback });

    if (evaluation.correct) {
      setSolved(true);
      const attemptId = `${pack.id}:${current.id}:${attemptSeq}`;
      if (!missedThisItem && !assistedThisItem) {
        recordPracticeOutcome(attemptId, 'first-try');
        setFirstTries((n) => n + 1);
      } else {
        recordPracticeOutcome(attemptId, 'repair');
        setRepairs((n) => n + 1);
      }
      if (isTransfer) {
        markCompleted('pack', pack.id);
      }
    } else if (evaluation.normalizedInput.length > 0) {
      if (!missedThisItem && !assistedThisItem) {
        const patternTag = classifySpellingErrorPattern(input, current, variety);
        if (patternTag) {
          recordPatternMiss(patternTag, current.id);
        }
      }
      setMissedThisItem(true);
    }
  };

  const reveal = () => {
    setAssistedThisItem(true);
    setRevealedWord(preferredWord);
    setStatus({
      ok: false,
      text: `Target spelling (${variety}): “${preferredWord}”. Type it once to practise the repair.`,
    });
  };

  const saveCurrent = () => {
    const accepted = Array.from(
      new Set([preferredWord, ...(current.acceptedAlways ?? [])].map((w) => w.toLowerCase())),
    );
    saveToNotebook({
      word: preferredWord,
      variety,
      band: pack.band,
      patternHint: current.hint,
      reviewPrompt: current.reviewPrompt,
      acceptedForms: accepted,
      outcome: missedThisItem || assistedThisItem ? 'repair' : 'independent',
    });
    setSavedWords((prev) => [...prev, preferredWord]);
    toast.success(`“${preferredWord}” added to your Spelling Notebook.`);
  };

  const advance = () => {
    if (isTransfer) {
      setDone(true);
      return;
    }
    setStepIndex((i) => i + 1);
    setInput('');
    setMissedThisItem(false);
    setAssistedThisItem(false);
    setShowHint(false);
    setRevealedWord(null);
    setStatus(null);
    setSolved(false);
    setAudioNote(null);
    setAttemptSeq((n) => n + 1);
  };

  const alreadySaved = savedWords.includes(preferredWord);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Studio
        </Button>
        <span className="label text-primary">
          {pack.band} · {isTransfer ? 'Unseen transfer check' : `Item ${stepIndex + 1} of ${items.length}`}
        </span>
      </div>

      {!isTransfer && (
        <Panel className="flex flex-col gap-4 bg-surface-low">
          <div>
            <h2 className="font-serif text-2xl text-ink">{pack.title}</h2>
            <p className="mt-1 text-sm text-ink-muted">{pack.ruleSummary}</p>
          </div>
          <div className="grid gap-px bg-surface-mid sm:grid-cols-2">
            {pack.contrasts.map((c) => (
              <div key={c.base} className="bg-surface-mid p-4">
                <p className="font-serif text-xl text-ink">
                  {c.base} <span className="text-primary">→</span> {c.derived}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Focus: <strong className="text-primary">{c.highlight}</strong> · {c.note}
                </p>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="label">{isTransfer ? 'Apply the pattern to a new word' : `Dictation & recall (${variety})`}</span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" type="button" onClick={() => playPrompt(false)}>
              <Volume2 className="size-4" aria-hidden />
              Listen
            </Button>
            <Button variant="ghost" size="sm" type="button" onClick={() => playPrompt(true)}>
              Slower
            </Button>
          </div>
        </div>
        {audioNote && <p className="text-xs text-ink-subtle">{audioNote}</p>}

        <p className="font-serif text-2xl leading-relaxed text-ink">{current.prompt}</p>

        {showHint && (
          <p className="bg-surface-mid px-4 py-2 text-sm text-ink-muted">
            <strong className="text-primary">Pattern cue:</strong> {current.hint}
          </p>
        )}

        <form onSubmit={onSubmit} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <label className="flex-1">
            <span className="label mb-2 block">Your spelling</span>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={revealedWord ?? 'Type the missing word'}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              disabled={solved}
              className="font-serif text-xl"
            />
          </label>
          <Button type="submit" disabled={solved}>
            <Check className="size-4" aria-hidden />
            Check
          </Button>
        </form>

        {status && (
          <div
            role="status"
            className={cn(
              'px-4 py-3 text-sm',
              status.ok ? 'bg-success-container text-success' : 'bg-surface-mid text-ink',
            )}
          >
            {status.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap gap-2">
            {!solved && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => {
                    setShowHint(true);
                    setAssistedThisItem(true);
                  }}
                >
                  <HelpCircle className="size-4" aria-hidden />
                  Show hint
                </Button>
                <Button variant="ghost" size="sm" type="button" onClick={reveal}>
                  <Eye className="size-4" aria-hidden />
                  Reveal spelling
                </Button>
              </>
            )}
            {(missedThisItem || solved) && (
              <Button
                variant="secondary"
                size="sm"
                type="button"
                disabled={alreadySaved}
                onClick={saveCurrent}
              >
                <BookmarkPlus className="size-4" aria-hidden />
                {alreadySaved ? 'Saved to notebook' : 'Save to notebook'}
              </Button>
            )}
          </div>

          {solved && (
            <Button type="button" onClick={advance}>
              {isTransfer ? 'Finish pack' : 'Next word'}
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          )}
        </div>
      </Panel>
    </div>
  );
}

