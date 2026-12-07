'use client';

import { BookOpen, CheckCircle2, Eye, EyeOff, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { useSpellingStore } from '@/features/spelling/spelling-store';
import {
  DECODABLE_STORY_PAIRS,
  DEFAULT_LEARNED_PATTERNS,
  EXCEPTION_WORDS,
  evaluateExceptionWordAttempt,
  evaluateStoryGap,
  gradeStoryUnderstanding,
  resolveExceptionSpans,
  type ExceptionAttemptEvaluation,
} from './decoding-data';
import { useDeviceBest } from './device-record';

function SpeakLineButton({ text, label, onPlay }: { text: string; label: string; onPlay?: () => void }) {
  const [status, setStatus] = useState('');

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const speak = () => {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setStatus('Audio playback unavailable here — read along at your own pace.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en';
    utterance.rate = 0.85;
    utterance.onerror = (event) => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        setStatus('Audio could not play — keep reading the text directly.');
      }
    };
    setStatus('');
    onPlay?.();
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="secondary" onClick={speak} className="gap-1.5 text-xs">
        <Volume2 className="size-3.5" aria-hidden />
        {label}
      </Button>
      {status && (
        <span role="status" className="text-xs text-ink-muted">
          {status}
        </span>
      )}
    </div>
  );
}

export function DecodableStoryPanel() {
  const [pairIndex, setPairIndex] = useState(0);
  const [stage, setStage] = useState<'teaching' | 'transfer'>('teaching');
  const [showPreview, setShowPreview] = useState(true);
  const [revealedCount, setRevealedCount] = useState(1);
  const [usedSupport, setUsedSupport] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState('');
  const [evidenceLine, setEvidenceLine] = useState<number | null>(null);

  const pair = DECODABLE_STORY_PAIRS[pairIndex]!;
  const story = stage === 'teaching' ? pair.teaching : pair.transfer;
  const gap = evaluateStoryGap(story, DEFAULT_LEARNED_PATTERNS);
  const visibleLines = story.lines.slice(0, revealedCount);
  const allRevealed = revealedCount >= story.lines.length;

  const { best: transferDone, record: recordTransfer } = useDeviceBest(`story-transfer:${pair.id}`, 1);

  const exposure = useDeviceBest(`story-exposure:${pair.id}`, 1);
  const [repeat, setRepeat] = useState(false);
  const previouslySeen = exposure.best === 1 || transferDone === 1;

  const result = selectedChoice
    ? gradeStoryUnderstanding({
        story,
        selectedChoice,
        usedSupport,
      })
    : null;

  const switchPair = (nextIndex: number) => {
    setPairIndex(nextIndex);
    setStage('teaching');
    setShowPreview(true);
    setRevealedCount(1);
    setUsedSupport(false);
    setSelectedChoice('');
    setEvidenceLine(null);
  };

  const openTransfer = () => {
    setRepeat(previouslySeen);
    exposure.record(1);
    setStage('transfer');
    setShowPreview(false);
    setRevealedCount(1);
    setUsedSupport(false);
    setSelectedChoice('');
    setEvidenceLine(null);
  };

  const chooseAnswer = (choice: string) => {
    setSelectedChoice(choice);
    const graded = gradeStoryUnderstanding({ story, selectedChoice: choice, usedSupport });
    if (!graded.correct) {
      setUsedSupport(true);
      setEvidenceLine(story.question.evidenceLineIndex);
      setRevealedCount((prev) => Math.max(prev, story.question.evidenceLineIndex + 1));
    } else if (stage === 'transfer') {
      recordTransfer(1);
    }
  };

  return (
    <section aria-label="Decodable stories & independent second read">
      <Panel className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="label flex items-center gap-1.5 text-primary">
            <BookOpen className="size-3.5" aria-hidden />
            Decodable stories & independent second read
          </span>
          <h2 id="decodable-stories-heading" className="mt-1 font-sans text-xl font-semibold tracking-tight text-ink">
            Read connected lines, then check transfer
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Preview new spellings first, reveal lines step by step, answer with the story open, then read a fresh story with the same patterns.
          </p>
        </div>
        {transferDone === 1 && (
          <span className="label bg-surface-high px-3 py-1 text-[0.65rem] text-primary">
            Transfer completed
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Decodable story sets">
        {DECODABLE_STORY_PAIRS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={pairIndex === idx}
            onClick={() => switchPair(idx)}
            className={`rounded-lg px-3 py-1.5 text-xs transition-colors ${
              pairIndex === idx
                ? 'bg-primary text-on-primary font-medium shadow-2xs'
                : 'border border-outline/75 bg-surface-mid text-ink hover:bg-surface-high'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-mid px-4 py-2.5 text-xs">
        <div>
          <span className="font-medium text-ink">
            {stage === 'teaching' ? `Story 1 (Teaching): ${story.title}` : `Story 2 (Transfer practice): ${story.title}`}
          </span>
          <span className="ml-2 text-ink-subtle">· {gap.recommendationLabel}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowPreview((v) => !v);
            if (!showPreview) setUsedSupport(true);
          }}
          className="underline text-primary"
        >
          {showPreview ? 'Hide preview' : 'Preview key words'}
        </button>
      </div>

      {showPreview && (
        <div className="border-l-2 border-primary bg-surface-mid p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="label text-[0.65rem] text-primary">
              {gap.suggestPreviewFirst ? 'Untaught patterns flagged for preview' : 'Quick sound preview'}
            </span>
            <SpeakLineButton text={gap.previewWords.map((w) => w.word).join(', ')} label="Hear preview words" />
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {gap.previewWords.map((item) => (
              <li key={item.word} className="bg-surface-low p-3 text-sm">
                <span className="font-serif text-lg text-ink">{item.word}</span>
                <span className="ml-2 text-xs text-primary">({item.pattern})</span>
                <p className="mt-1 text-xs text-ink-muted">{item.note}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-3 bg-surface-mid p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="label text-[0.65rem] text-ink-subtle">
            {story.levelLabel} · Line {visibleLines.length} of {story.lines.length}
          </span>
          <div className="flex items-center gap-2">
            <SpeakLineButton text={visibleLines.join(' ')} label="Listen to lines" onPlay={() => setUsedSupport(true)} />
          </div>
        </div>
        <ol className="space-y-2">
          {visibleLines.map((line, index) => (
            <li
              key={line}
              className={`px-3 py-2 font-serif text-2xl text-ink transition-colors ${
                evidenceLine === index ? 'border-l-2 border-primary bg-surface-low' : ''
              }`}
            >
              <span className="mr-2 font-sans text-xs text-ink-subtle">{index + 1}.</span>
              {line}
            </li>
          ))}
        </ol>
        {!allRevealed && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setRevealedCount((n) => Math.min(story.lines.length, n + 1))}
          >
            Reveal next line
          </Button>
        )}
      </div>

      {allRevealed && (
        <div className="space-y-3 bg-surface-low p-4">
          <p className="font-medium text-ink">{story.question.prompt}</p>
          <div className="flex flex-wrap gap-2">
            {story.question.choices.map((choice) => (
              <Button
                key={choice}
                type="button"
                variant={selectedChoice === choice ? 'primary' : 'secondary'}
                disabled={result?.correct}
                onClick={() => chooseAnswer(choice)}
              >
                {choice}
              </Button>
            ))}
          </div>
          {result && (
            <div role="status" className="space-y-2 pt-1 text-sm">
              <p className={result.correct ? 'font-medium text-primary' : 'text-ink-muted'}>
                {result.correct && stage === 'transfer' ? 'Correct. ' + story.lines[story.question.evidenceLineIndex] : result.feedback}
              </p>
              {result.correct && (
                <p className="text-xs text-ink-subtle">
                  Recorded mode: <span className="font-medium text-ink">{result.mode}</span>
                </p>
              )}
              {result.correct && stage === 'teaching' && result.suggestUnseenTransfer && (
                <div className="pt-1">
                  <Button type="button" onClick={openTransfer}>
                    {previouslySeen ? 'Reread transfer story' : 'Read unseen transfer story'}: {pair.transfer.title}
                  </Button>
                </div>
              )}
              {result.correct && stage === 'transfer' && (
                <p className="flex items-center gap-1.5 text-xs text-primary">
                  <CheckCircle2 className="size-4" aria-hidden />
                  {usedSupport ? 'Completed with support.' : repeat ? 'Completed a familiar story independently.' : 'Independent transfer check verified on an unseen story.'}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </Panel>
    </section>
  );
}

export function IrregularWordPanel() {
  const variety = useSpellingStore((s) => s.variety);
  const setVariety = useSpellingStore((s) => s.setVariety);
  const saveToNotebook = useSpellingStore((s) => s.saveToNotebook);

  const [wordIndex, setWordIndex] = useState(0);
  const [modelHidden, setModelHidden] = useState(false);
  const [modelRevealedBeforeAttempt, setModelRevealedBeforeAttempt] = useState(false);
  const [recognitionChoice, setRecognitionChoice] = useState('');
  const [writtenInput, setWrittenInput] = useState('');
  const [evaluation, setEvaluation] = useState<ExceptionAttemptEvaluation | null>(null);

  const item = EXCEPTION_WORDS[wordIndex]!;
  const resolved = resolveExceptionSpans(item, variety);

  const selectWord = (nextIndex: number) => {
    setWordIndex(nextIndex);
    setModelHidden(false);
    setModelRevealedBeforeAttempt(false);
    setRecognitionChoice('');
    setWrittenInput('');
    setEvaluation(null);
  };

  const toggleModel = () => {
    if (modelHidden) {
      setModelHidden(false);
      setModelRevealedBeforeAttempt(true);
    } else {
      setModelHidden(true);
    }
  };

  const submitCheck = (event: React.FormEvent) => {
    event.preventDefault();
    const outcome = evaluateExceptionWordAttempt({
      item,
      recognitionChoice,
      writtenAttempt: writtenInput,
      modelRevealedBeforeAttempt,
    });
    setEvaluation(outcome);

    if (outcome.queueSpellingCandidate) {
      saveToNotebook({
        word: item.word,
        variety,
        band: item.band,
        patternHint: resolved.note,
        reviewPrompt: item.transferSentence,
        acceptedForms: [item.word],
        outcome: 'repair',
      });
    }
  };

  return (
    <section aria-label="Common words with unexpected spellings">
      <Panel className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="label flex items-center gap-1.5 text-primary">
            <Sparkles className="size-3.5" aria-hidden />
            Common words with unexpected spellings
          </span>
          <h2 id="irregular-words-heading" className="mt-1 font-sans text-xl font-semibold tracking-tight text-ink">
            Notice what is regular, remember the surprise
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Reading recognition and written reconstruction are scored separately so a spelling miss keeps reading credit while queuing spelling review.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-outline/80 bg-surface-mid p-1 text-xs" role="group" aria-label="Pronunciation variety">
          {(['US', 'UK'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setVariety(code)}
              aria-pressed={variety === code}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                variety === code ? 'bg-primary text-on-primary font-medium shadow-2xs' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Exception word targets">
        {EXCEPTION_WORDS.map((entry, idx) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={wordIndex === idx}
            onClick={() => selectWord(idx)}
            className={`rounded-lg px-3 py-1.5 text-xs transition-colors ${
              wordIndex === idx
                ? 'bg-primary text-on-primary font-medium shadow-2xs'
                : 'border border-outline/75 bg-surface-mid text-ink hover:bg-surface-high'
            }`}
          >
            {entry.word}
          </button>
        ))}
      </div>

      <div className="space-y-3 bg-surface-mid p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-ink">
            Context: <span className="font-serif text-lg">{item.introSentence}</span>
          </p>
          <Button type="button" variant="secondary" onClick={toggleModel} className="gap-1.5 text-xs">
            {modelHidden ? <Eye className="size-3.5" aria-hidden /> : <EyeOff className="size-3.5" aria-hidden />}
            {modelHidden ? 'Show spelling model' : 'Hide model for recall'}
          </Button>
        </div>

        {!modelHidden ? (
          <div className="space-y-3 bg-surface-low p-4">
            <div className="flex flex-wrap items-center gap-2" aria-label={`Letter groups for ${item.word}`}>
              {resolved.spans.map((span, idx) => (
                <div
                  key={`${span.letters}-${idx}`}
                  className={`px-3 py-2 text-center ${
                    span.regular
                      ? 'bg-surface-mid text-ink'
                      : 'border border-dashed border-primary bg-primary/10 text-primary'
                  }`}
                >
                  <span className="block font-serif text-3xl leading-none">{span.letters}</span>
                  <span className="label mt-1 block text-[0.55rem]">
                    {span.regular ? 'regular' : 'unexpected'}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-ink-muted">{resolved.note}</p>
          </div>
        ) : (
          <p className="bg-surface-low px-4 py-3 text-xs text-ink-subtle">
            Model hidden — complete recognition and written reconstruction below from memory.
          </p>
        )}
      </div>

      <form onSubmit={submitCheck} className="space-y-4 bg-surface-mid p-4">
        <div>
          <span className="label text-[0.65rem] text-primary">1. Reading recognition check</span>
          <p className="mt-1 text-sm text-ink">{item.recognitionPrompt}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {item.recognitionChoices.map((choice) => (
              <Button
                key={choice}
                type="button"
                variant={recognitionChoice === choice ? 'primary' : 'secondary'}
                onClick={() => setRecognitionChoice(choice)}
              >
                {choice}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor={`exc-input-${item.id}`} className="label block text-[0.65rem] text-primary">
            2. Written reconstruction in a new sentence
          </label>
          <p className="mt-1 text-sm text-ink-muted">{item.transferSentence}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              id={`exc-input-${item.id}`}
              type="text"
              value={writtenInput}
              onChange={(e) => setWrittenInput(e.target.value)}
              placeholder="Type the missing word…"
              autoComplete="off"
              spellCheck={false}
              className="w-56 rounded-lg border border-outline bg-surface-low px-3.5 py-2 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none"
            />
            <Button type="submit">Check recall</Button>
          </div>
        </div>

        {evaluation && (
          <div role="status" className="space-y-2 border-l-2 border-primary bg-surface-low p-3 text-sm">
            <p className="font-medium text-ink">
              Recognition: {evaluation.recognitionPassed ? 'Reading recognition passed' : 'Not yet identified'} ·{' '}
              Written: {evaluation.writtenPassed ? 'Exact match' : 'Needs spelling review'}
            </p>
            {evaluation.firstDifference && (
              <p className="text-xs text-ink-muted">{evaluation.firstDifference}</p>
            )}
            <p className="text-xs text-ink-subtle">
              Evidence label: <span className="font-medium text-ink">{evaluation.evidenceLabel}</span>
              {evaluation.evidenceLabel === 'written-supported' && ' (practice evidence only — independent written review stays open)'}
              {evaluation.queueSpellingCandidate && ' · Spelling candidate queued in your /spelling review notebook; reading credit preserved.'}
            </p>
            {evaluation.queueSpellingCandidate && (
              <div>
                <ButtonLink href="/spelling" variant="ghost" className="px-0 text-xs">
                  Review queued words in Spelling Studio →
                </ButtonLink>
              </div>
            )}
          </div>
        )}
      </form>
    </Panel>
    </section>
  );
}
