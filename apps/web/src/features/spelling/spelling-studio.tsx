'use client';

import { BookMarked, CheckCircle2, FileCheck2, Layers, Sparkles, Trash2, Volume2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { PageHeader, Panel, StatTile } from '@/components/ui/data';
import { Skeleton } from '@/components/ui/feedback';
import { SegmentedControl } from '@/components/ui/segmented';
import { useDueClock } from '@/hooks/use-due-clock';
import { formatRelativeDay, pluralize } from '@/lib/format';
import { cn } from '@/lib/utils';

const ContextChoiceExercise = dynamic(() => import('./context-proofread-exercise').then((m) => m.ContextChoiceExercise), {
  loading: () => <Skeleton className="h-80" />,
});
const ProofreadExercise = dynamic(() => import('./context-proofread-exercise').then((m) => m.ProofreadExercise), {
  loading: () => <Skeleton className="h-80" />,
});
const ErrorPatternCoach = dynamic(() => import('./error-pattern-coach').then((m) => m.ErrorPatternCoach), {
  loading: () => <Skeleton className="h-80" />,
});
const NotebookReview = dynamic(() => import('./notebook-review').then((m) => m.NotebookReview), {
  loading: () => <Skeleton className="h-80" />,
});
const PatternDictationExercise = dynamic(() => import('./pattern-dictation-exercise').then((m) => m.PatternDictationExercise), {
  loading: () => <Skeleton className="h-80" />,
});
const SoundTilesExercise = dynamic(() => import('./sound-tiles-exercise').then((m) => m.SoundTilesExercise), {
  loading: () => <Skeleton className="h-80" />,
});
import {
  CONTEXT_CHOICE_ITEMS,
  type ContextChoiceItem,
  ERROR_PATTERN_LESSONS,
  type ErrorPatternTag,
  type LanguageVariety,
  PATTERN_PACKS,
  type PatternPack,
  PROOFREAD_PASSAGES,
  type ProofreadPassage,
  SOUND_TILE_ITEMS,
  type SoundTileItem,
  SPELLING_BANDS,
  type SpellingBand,
} from './spelling-data';
import { useSpellingStore } from './spelling-store';

type ActiveActivity =
  | { kind: 'tiles'; item: SoundTileItem }
  | { kind: 'pack'; pack: PatternPack }
  | { kind: 'context'; item: ContextChoiceItem }
  | { kind: 'proofread'; passage: ProofreadPassage }
  | { kind: 'pattern-coach'; tag: ErrorPatternTag; wordIds: string[] }
  | { kind: 'review' }
  | null;

export function SpellingStudio() {
  const band = useSpellingStore((s) => s.band);
  const variety = useSpellingStore((s) => s.variety);
  const notebook = useSpellingStore((s) => s.notebook);
  const evidence = useSpellingStore((s) => s.evidence);
  const patternMisses = useSpellingStore((s) => s.patternMisses);
  const setBand = useSpellingStore((s) => s.setBand);
  const setVariety = useSpellingStore((s) => s.setVariety);
  const removeNotebookCard = useSpellingStore((s) => s.removeNotebookCard);

  const [activity, setActivity] = useState<ActiveActivity>(null);
  const [previewBand, setPreviewBand] = useState<SpellingBand | null>(null);

  const notebookCards = useMemo(
    () => Object.values(notebook).sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt)),
    [notebook],
  );
  const now = useDueClock(useMemo(() => notebookCards.map((c) => c.nextReviewAt), [notebookCards]));

  const shownBand = previewBand ?? band;
  const bandMeta = SPELLING_BANDS.find((b) => b.id === shownBand) ?? SPELLING_BANDS[2]!;

  const recommendedPack = useMemo(
    () => PATTERN_PACKS.find((p) => p.band === band) ?? PATTERN_PACKS[2]!,
    [band],
  );
  const recommendedTile = useMemo(
    () => SOUND_TILE_ITEMS.find((t) => t.band === band) ?? SOUND_TILE_ITEMS[0]!,
    [band],
  );
  const dueCards = useMemo(
    () => notebookCards.filter((card) => new Date(card.nextReviewAt).getTime() <= now),
    [notebookCards, now],
  );
  const suggestedPatterns = useMemo(
    () =>
      Object.entries(patternMisses)
        .filter(([, ids]) => ids.length >= 2)
        .map(([tag, ids]) => ({ tag: tag as ErrorPatternTag, wordIds: ids, lesson: ERROR_PATTERN_LESSONS[tag as ErrorPatternTag] }))
        .filter((entry) => Boolean(entry.lesson)),
    [patternMisses],
  );

  if (activity?.kind === 'tiles') {
    return <SoundTilesExercise item={activity.item} onBack={() => setActivity(null)} />;
  }
  if (activity?.kind === 'pack') {
    return <PatternDictationExercise pack={activity.pack} onBack={() => setActivity(null)} />;
  }
  if (activity?.kind === 'context') {
    return <ContextChoiceExercise item={activity.item} onBack={() => setActivity(null)} />;
  }
  if (activity?.kind === 'proofread') {
    return <ProofreadExercise passage={activity.passage} onBack={() => setActivity(null)} />;
  }
  if (activity?.kind === 'pattern-coach') {
    const lesson = ERROR_PATTERN_LESSONS[activity.tag];
    return <ErrorPatternCoach lesson={lesson} observedWordIds={activity.wordIds} onBack={() => setActivity(null)} />;
  }
  if (activity?.kind === 'review') {
    return (
      <NotebookReview
        cards={dueCards.length > 0 ? dueCards : notebookCards}
        onDone={() => setActivity(null)}
      />
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Spelling Studio"
        title="Practise spelling independently"
        description="Choose a spelling band independently of your reading level. Learn patterns, build words from sounds, proofread realistic notes, and review tricky words later."
        actions={
          <SegmentedControl<LanguageVariety>
            label="Spelling variety"
            size="sm"
            options={[
              { value: 'US', label: 'US spelling' },
              { value: 'UK', label: 'UK spelling' },
            ]}
            value={variety}
            onChange={setVariety}
          />
        }
      />

      {/* Evidence summary */}
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="First tries" value={evidence.firstTries} hint="Independent spellings" accent />
        <StatTile label="Supported repairs" value={evidence.repairs} hint="Fixed after feedback" />
        <StatTile label="Delayed recalls" value={evidence.delayedRecalls} hint="Notebook checks passed" />
        <StatTile
          label="Notebook due"
          value={dueCards.length}
          hint={`${pluralize(notebookCards.length, 'saved word')} total`}
        />
      </div>

      {/* Independent band selector + preview */}
      <Panel className="mb-4 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Your spelling band: {band.toUpperCase()}</h2>
            <p className="text-sm text-ink-muted">
              Changing your spelling band keeps your reading level and WPM pace untouched.
            </p>
          </div>
          {previewBand && previewBand !== band && (
            <Button
              size="sm"
              onClick={() => {
                setBand(previewBand);
                setPreviewBand(null);
              }}
            >
              Switch to {previewBand}
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Preview or select spelling band">
          {SPELLING_BANDS.map((b) => {
            const isActive = b.id === band;
            const isPreview = b.id === shownBand;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setPreviewBand(b.id)}
                className={cn(
                  'rounded-lg px-3.5 py-2 text-xs font-semibold tracking-[0.08em] uppercase transition-colors',
                  isPreview
                    ? 'bg-primary text-on-primary shadow-2xs'
                    : isActive
                      ? 'border border-indigo-200 bg-indigo-50 text-primary'
                      : 'border border-outline bg-surface-lowest text-ink-muted hover:bg-surface-mid hover:text-ink',
                )}
              >
                {b.label}
                {isActive ? ' · active' : ''}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl border border-outline bg-surface-lowest p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="label text-primary">
              {bandMeta.label} preview · {bandMeta.previewWord}
            </span>
            {shownBand === band && <span className="text-xs text-success">Current active band</span>}
          </div>
          <p className="mt-2 text-sm text-ink">{bandMeta.focus}</p>
          <p className="mt-1 font-serif text-lg text-ink-muted">{bandMeta.previewCue}</p>
        </div>
      </Panel>

      {/* Main studio actions */}
      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Panel className="flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-2">
            <span className="label flex items-center gap-2 text-primary">
              <Sparkles className="size-4" aria-hidden />
              Recommended for {band}
            </span>
            <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">{recommendedPack.title}</h2>
            <p className="text-sm leading-relaxed text-ink-muted">{recommendedPack.ruleSummary}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setActivity({ kind: 'pack', pack: recommendedPack })}>
              Start pattern &amp; dictation
            </Button>
            {(band === 'foundations' || band === 'A1') && (
              <Button
                variant="secondary"
                onClick={() => setActivity({ kind: 'tiles', item: recommendedTile })}
              >
                <Volume2 className="size-4" aria-hidden />
                Sound boxes &amp; tiles
              </Button>
            )}
          </div>
        </Panel>

        <Panel className="flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-2">
            <span className="label flex items-center gap-2 text-primary">
              <BookMarked className="size-4" aria-hidden />
              Personal spelling notebook
            </span>
            <h2 className="font-sans text-2xl font-bold tracking-tight text-ink">
              {dueCards.length > 0
                ? `${pluralize(dueCards.length, 'word')} due for recall`
                : notebookCards.length > 0
                  ? 'All caught up for now'
                  : 'Save tricky words as you practise'}
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              Missed or saved words return in a fresh sentence after 1, 3, 7, and 14 days so you prove
              independent recall—not just short-term copying.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant={dueCards.length > 0 ? 'primary' : 'secondary'}
              disabled={notebookCards.length === 0}
              onClick={() => setActivity({ kind: 'review' })}
            >
              {dueCards.length > 0
                ? `Review ${pluralize(dueCards.length, 'due word')}`
                : notebookCards.length > 0
                  ? `Practise ${pluralize(notebookCards.length, 'saved word')}`
                  : 'Notebook empty'}
            </Button>
          </div>
        </Panel>
      </div>

      {/* Feature 4.8: Suggested Pattern Repair when 2+ distinct words share an error pattern */}
      {suggestedPatterns.length > 0 && (
        <Panel className="mb-4 space-y-4 border-primary/35">
          <div>
            <span className="label text-primary">Suggested focus from independent misses (Feature 4.8)</span>
            <h2 className="mt-1 font-sans text-xl font-semibold tracking-tight text-ink">Targeted error-pattern transfer check</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {suggestedPatterns.map(({ tag, wordIds, lesson }) => (
              <div key={tag} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline bg-surface-lowest p-4">
                <div>
                  <p className="font-serif text-lg text-ink">{lesson.title}</p>
                  <span className="text-xs text-ink-muted">
                    Observed across {wordIds.length} distinct words
                  </span>
                </div>
                <Button size="sm" onClick={() => setActivity({ kind: 'pattern-coach', tag, wordIds })}>
                  Practise &amp; transfer
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* Sound-to-Print Packs */}
      <Panel className="mb-4">
        <div className="mb-5 flex items-center gap-2">
          <Volume2 className="size-4 text-primary" aria-hidden />
          <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Sound-to-print &amp; letter tiles</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {SOUND_TILE_ITEMS.map((item) => {
            const done = evidence.completedTileIds.includes(item.id);
            return (
              <div key={item.id} className="flex flex-col justify-between gap-4 rounded-xl border border-outline/80 bg-surface-mid/60 p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="label text-[0.65rem]">{item.band}</span>
                    {done && <CheckCircle2 className="size-4 text-success" aria-label="Completed" />}
                  </div>
                  <h3 className="mt-2 font-serif text-2xl text-ink">{item.word}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{item.meaning}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActivity({ kind: 'tiles', item })}>
                  Build with sound boxes
                </Button>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Pattern Packs across all bands */}
      <Panel className="mb-4">
        <div className="mb-5 flex items-center gap-2">
          <Layers className="size-4 text-primary" aria-hidden />
          <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Pattern &amp; dictation packs</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PATTERN_PACKS.map((pack) => {
            const done = evidence.completedPackIds.includes(pack.id);
            return (
              <div key={pack.id} className="flex flex-col justify-between gap-4 rounded-xl border border-outline/80 bg-surface-mid/60 p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="label text-[0.65rem] text-primary">{pack.band}</span>
                    {done && <CheckCircle2 className="size-4 text-success" aria-label="Completed" />}
                  </div>
                  <h3 className="mt-2 font-sans text-base font-semibold tracking-tight text-ink">{pack.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{pack.ruleSummary}</p>
                </div>
                <Button
                  variant={pack.band === band ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setActivity({ kind: 'pack', pack })}
                >
                  Open pack
                </Button>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Homophones & Proofreading */}
      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 font-sans text-xl font-semibold tracking-tight text-ink">Homophones &amp; words in context</h2>
          <div className="flex flex-col gap-3">
            {CONTEXT_CHOICE_ITEMS.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 rounded-xl border border-outline bg-surface-lowest p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{item.band}</span>
                  <p className="font-serif text-lg text-ink">{item.contrastPair.join(' vs ')}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActivity({ kind: 'context', item })}>
                  Practise
                </Button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <div className="mb-4 flex items-center gap-2">
            <FileCheck2 className="size-4 text-primary" aria-hidden />
            <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Proofread a message</h2>
          </div>
          <div className="flex flex-col gap-3">
            {PROOFREAD_PASSAGES.map((passage) => {
              const done = evidence.completedProofreadIds.includes(passage.id);
              return (
                <div key={passage.id} className="flex items-center justify-between gap-4 rounded-xl border border-outline bg-surface-lowest p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="label text-[0.65rem] text-primary">{passage.band}</span>
                      {done && <CheckCircle2 className="size-3.5 text-success" aria-label="Completed" />}
                    </div>
                    <p className="font-serif text-lg text-ink">{passage.title}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setActivity({ kind: 'proofread', passage })}
                  >
                    Proofread
                  </Button>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      {/* Saved Notebook List */}
      {notebookCards.length > 0 && (
        <Panel>
          <h2 className="mb-4 font-sans text-xl font-semibold tracking-tight text-ink">Saved notebook cards ({notebookCards.length})</h2>
          <ul className="flex flex-col gap-3">
            {notebookCards.map((card) => {
              const isDue = new Date(card.nextReviewAt).getTime() <= now;
              return (
                <li key={card.key} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline bg-surface-lowest p-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-serif text-2xl text-ink">{card.word}</span>
                      <span className="label text-[0.65rem]">
                        {card.band} · {card.variety} · {card.lastOutcome}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted">{card.patternHint}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn('text-xs', isDue ? 'text-primary' : 'text-ink-subtle')}>
                      {isDue ? 'Due now' : `Next ${formatRelativeDay(card.nextReviewAt)}`}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${card.word} from spelling notebook`}
                      onClick={() => removeNotebookCard(card.key)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </>
  );
}

