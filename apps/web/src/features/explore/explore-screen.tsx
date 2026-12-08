'use client';

import { BookOpen, Check, Compass, Layers, Sparkles } from 'lucide-react';
import dynamic from 'next/dynamic';
import { type KeyboardEvent, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/data';
import { Skeleton } from '@/components/ui/feedback';
import { SegmentedControl } from '@/components/ui/segmented';
import { useProfile, useUpdateProfile } from '@/features/auth/use-profile';
import { useSpellingStore } from '@/features/spelling/spelling-store';
import { errorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import {
  type AtlasBand,
  BAND_ATLAS,
  evaluateReadingSampler,
  PARALLEL_SHARED_FACTS,
  PARALLEL_TOPIC_TITLE,
  PARALLEL_VERSIONS,
  READING_SAMPLER_BLOCKS,
  type SamplerOutcome,
  type SectionAnchorId,
} from './atlas-data';

const SpellingSampler = dynamic(() => import('./spelling-sampler').then((m) => m.SpellingSampler), {
  loading: () => <Skeleton className="mt-4 h-48" />,
});

type ExploreTab = 'atlas' | 'parallel' | 'sampler';

function LevelAtlasTab() {
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const spellingBand = useSpellingStore((s) => s.band);
  const setSpellingBand = useSpellingStore((s) => s.setBand);

  const [selectedBand, setSelectedBand] = useState<AtlasBand>('A2');
  const [strand, setStrand] = useState<'reading' | 'spelling'>('reading');
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const sample = BAND_ATLAS.find((b) => b.band === selectedBand) ?? BAND_ATLAS[2]!;

  const selectBand = (band: AtlasBand) => {
    setSelectedBand(band);
    setPickedOption(null);
    setRevealed(false);
  };

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % BAND_ATLAS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + BAND_ATLAS.length) % BAND_ATLAS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = BAND_ATLAS.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const target = BAND_ATLAS[nextIdx]!;
    selectBand(target.band);
    tabRefs.current[nextIdx]?.focus();
  };

  const applyReadingLevel = () => {
    if (!profile?.onboarded) {
      toast.info(`Previewing ${sample.label}. Open Library to browse ${sample.libraryLevel} passages.`);
      return;
    }
    updateProfile.mutate(
      { levelSlug: sample.libraryLevel },
      {
        onSuccess: () => toast.success(`Reading level set to ${sample.libraryLevel}.`),
        onError: (err) => toast.error(errorMessage(err)),
      },
    );
  };

  const applySpellingBand = () => {
    setSpellingBand(sample.band);
    toast.success(`Spelling Studio band set to ${sample.label} (reading level unchanged).`);
  };

  return (
    <div className="space-y-px">
      <Panel className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose a band to preview">
            {BAND_ATLAS.map((item, idx) => {
              const selected = item.band === selectedBand;
              return (
                <button
                  key={item.band}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`atlas-tab-${item.band}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onKeyDown={(e) => onTabKeyDown(e, idx)}
                  onClick={() => selectBand(item.band)}
                  className={cn(
                    'px-3.5 py-2 text-xs font-semibold tracking-[0.1em] uppercase transition-colors',
                    selected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <SegmentedControl<'reading' | 'spelling'>
            label="Preview strand"
            size="sm"
            options={[
              { value: 'reading', label: 'Reading preview' },
              { value: 'spelling', label: 'Spelling preview' },
            ]}
            value={strand}
            onChange={(next) => {
              setStrand(next);
              setPickedOption(null);
              setRevealed(false);
            }}
          />
        </div>

        <p className="text-xs text-ink-subtle">
          Previewing a band never changes your active reading ({profile?.levelSlug ?? 'starter'}) or spelling (
          {spellingBand}) settings until you confirm.
        </p>
      </Panel>

      {strand === 'reading' ? (
        <div role="tabpanel" aria-labelledby={`atlas-tab-${sample.band}`}>
        <Panel className="space-y-6">
          <div>
            <span className="label text-primary">{sample.label} · {sample.readingTitle}</span>
            <p className="mt-3 bg-surface-lowest p-5 font-serif text-2xl leading-relaxed text-ink">
              {sample.readingPrompt}
            </p>
          </div>

          <fieldset className="space-y-3">
            <legend className="font-serif text-xl text-ink">{sample.readingQuestion}</legend>
            <div className="flex flex-col gap-2">
              {sample.readingOptions.map((opt, idx) => (
                <label
                  key={opt}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm transition-colors focus-within:ring-2 focus-within:ring-primary',
                    pickedOption === idx
                      ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                      : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                  )}
                >
                  <input
                    type="radio"
                    name={`atlas-q-${sample.band}`}
                    value={idx}
                    checked={pickedOption === idx}
                    onChange={() => setPickedOption(idx)}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {(revealed || pickedOption !== null) && (
            <div className="bg-surface-mid px-4 py-3 text-sm text-ink">
              <strong className="text-primary">Worked answer:</strong> {sample.readingOptions[sample.readingCorrectIndex]}.{' '}
              {sample.readingExplanation}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-high pt-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => setRevealed(true)}>
                Reveal worked answer
              </Button>
              <ButtonLink href={sample.destinationHref} variant="secondary" size="sm">
                Open {sample.label} tasks
              </ButtonLink>
            </div>
            <Button size="sm" onClick={applyReadingLevel} loading={updateProfile.isPending}>
              <Check className="size-4" aria-hidden />
              Set reading to {sample.libraryLevel}
            </Button>
          </div>
        </Panel>
        </div>
      ) : (
        <div role="tabpanel" aria-labelledby={`atlas-tab-${sample.band}`}>
        <Panel className="space-y-6">
          <div>
            <span className="label text-primary">{sample.label} · Spelling focus</span>
            <h3 className="mt-1 font-serif text-2xl text-ink">{sample.spellingFocus}</h3>
            <p className="mt-3 bg-surface-lowest p-5 font-serif text-2xl text-ink">{sample.spellingPrompt}</p>
          </div>

          {revealed && (
            <div className="bg-surface-mid px-4 py-3 text-sm text-ink">
              <strong className="text-primary">Answer:</strong> {sample.spellingAnswer}. {sample.spellingExplanation}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-high pt-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" size="sm" onClick={() => setRevealed(true)}>
                Reveal worked answer
              </Button>
              <ButtonLink href="/spelling" variant="secondary" size="sm">
                Open Spelling Studio
              </ButtonLink>
            </div>
            <Button size="sm" onClick={applySpellingBand}>
              <Check className="size-4" aria-hidden />
              Set spelling band to {sample.band}
            </Button>
          </div>
        </Panel>
        </div>
      )}
    </div>
  );
}

function ParallelTextsTab() {
  const [band, setBand] = useState<AtlasBand>('A2');
  const [anchor, setAnchor] = useState<SectionAnchorId>('closure');
  const [anchorNotice, setAnchorNotice] = useState<string | null>(null);
  const [picked, setPicked] = useState<number | null>(null);

  const version = PARALLEL_VERSIONS.find((v) => v.band === band) ?? PARALLEL_VERSIONS[2]!;

  const switchBand = (nextBand: AtlasBand) => {
    const target = PARALLEL_VERSIONS.find((v) => v.band === nextBand)!;
    const hasAnchor = target.sections.some((s) => s.anchorId === anchor);
    if (!hasAnchor) {
      const fallback = target.sections[target.sections.length - 1]?.anchorId ?? 'closure';
      setAnchor(fallback);
      setAnchorNotice(
        `The “${anchor}” section is only present in more detailed versions; moved to the closest matching section in ${nextBand}.`,
      );
    } else {
      setAnchorNotice(null);
    }
    setBand(nextBand);
    setPicked(null);
  };

  return (
    <div className="space-y-px">
      <Panel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="label text-primary">Same topic · 7 reading levels</span>
            <h2 className="mt-1 font-serif text-3xl text-ink">{PARALLEL_TOPIC_TITLE}</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PARALLEL_VERSIONS.map((v) => (
              <button
                key={v.band}
                type="button"
                onClick={() => switchBand(v.band)}
                className={cn(
                  'px-3 py-1.5 text-xs font-semibold tracking-[0.08em] uppercase transition-colors',
                  v.band === band
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                )}
              >
                {v.band}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-surface-mid p-4 text-xs text-ink-muted">
          <strong className="label mr-2 text-primary">Shared facts across every version:</strong>
          {PARALLEL_SHARED_FACTS.join(' · ')}
        </div>

        {anchorNotice && (
          <p role="status" className="bg-surface-high px-4 py-2 text-xs text-primary">
            {anchorNotice}
          </p>
        )}
      </Panel>

      <Panel className="space-y-6">
        <h3 className="font-serif text-2xl text-ink">
          {band} · {version.title}
        </h3>
        <div className="space-y-4">
          {version.sections.map((section) => {
            const focused = section.anchorId === anchor;
            return (
              <button
                key={section.anchorId}
                type="button"
                onClick={() => {
                  setAnchor(section.anchorId);
                  setAnchorNotice(null);
                }}
                className={cn(
                  'block w-full p-5 text-left transition-colors',
                  focused ? 'bg-surface-high shadow-[inset_2px_0_0_var(--color-primary)]' : 'bg-surface-low hover:bg-surface-high',
                )}
              >
                <span className="label block text-[0.65rem] text-primary">{section.heading}</span>
                <p className="mt-2 font-serif text-xl leading-relaxed text-ink">{section.body}</p>
              </button>
            );
          })}
        </div>

        <div className="space-y-3 border-t border-surface-high pt-4">
          <span className="label text-primary">Version-specific check</span>
          <p className="font-serif text-xl text-ink">{version.question}</p>
          <div className="flex flex-wrap gap-2">
            {version.options.map((opt, idx) => (
              <Button
                key={opt}
                variant={picked === idx ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setPicked(idx)}
              >
                {opt}
              </Button>
            ))}
          </div>
          {picked !== null && (
            <p
              role="status"
              className={cn(
                'px-4 py-3 text-sm',
                picked === version.correctIndex ? 'bg-success-container text-success' : 'bg-surface-mid text-ink',
              )}
            >
              {picked === version.correctIndex ? 'Correct: ' : 'Check the text: '}
              {version.explanation}
            </p>
          )}
        </div>
      </Panel>
    </div>
  );
}

type ReadingBlock = keyof typeof READING_SAMPLER_BLOCKS;

const READING_BLOCKS: Array<{ value: ReadingBlock; label: string }> = [
  { value: 'starter', label: 'Starter (A1)' },
  { value: 'intermediate', label: 'Intermediate (B1–B2)' },
  { value: 'advanced', label: 'Advanced (C1–C2)' },
];

function QuickSamplerTab() {
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const [block, setBlock] = useState<ReadingBlock>('intermediate');
  const [answers, setAnswers] = useState<Array<number | undefined>>([undefined, undefined, undefined]);
  const [outcome, setOutcome] = useState<SamplerOutcome | null>(null);

  const [first, setFirst] = useState<{ block: ReadingBlock; outcome: SamplerOutcome } | null>(null);
  const questions = READING_SAMPLER_BLOCKS[block];
  const blockIndex = READING_BLOCKS.findIndex(({ value }) => value === block);
  const followUp = outcome && !outcome.limitedEvidence && !first
    ? READING_BLOCKS[blockIndex + (outcome.correctCount === 3 ? 1 : outcome.correctCount < 2 ? -1 : 0)]
    : undefined;

  const result = first && outcome && !outcome.limitedEvidence
    ? READING_BLOCKS.filter(({ value }) =>
        (value === first.block && first.outcome.correctCount >= 2) ||
        (value === block && outcome.correctCount >= 2),
      ).at(-1) ?? READING_BLOCKS[Math.min(blockIndex, READING_BLOCKS.findIndex(({ value }) => value === first.block))]
    : undefined;
  const suggestedLevel = result?.value ?? outcome?.suggestedLevel;
  const suggestedLabel = result?.label ?? outcome?.suggestedLabel;

  const selectBlock = (next: ReadingBlock) => {
    setFirst(null);
    setBlock(next);
    setAnswers([undefined, undefined, undefined]);
    setOutcome(null);
  };

  const setAnswer = (qIdx: number, optIdx: number) => {
    setOutcome(null);
    setAnswers((prev) => prev.map((val, i) => (i === qIdx ? optIdx : val)));
  };

  const confirmSuggestion = () => {
    if (!suggestedLevel || !suggestedLabel) return;
    if (!profile?.onboarded) {
      toast.info(`Suggested level: ${suggestedLabel}. Complete onboarding or open Library.`);
      return;
    }
    updateProfile.mutate(
      { levelSlug: suggestedLevel },
      {
        onSuccess: () => toast.success(`Starting reading level updated to ${suggestedLabel}.`),
        onError: (err) => toast.error(errorMessage(err)),
      },
    );
  };

  return (
    <div className="space-y-px">
      <Panel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="label text-primary">Optional reading check</span>
            <h2 className="mt-1 font-serif text-2xl text-ink">Find a comfortable reading shelf</h2>
          </div>
          {!first && (
            <SegmentedControl<ReadingBlock>
              label="Sampler starting block"
              size="sm"
              options={READING_BLOCKS}
              value={block}
              onChange={selectBlock}
            />
          )}
        </div>
        <p className="text-sm text-ink-muted">
          Try up to six questions. You can skip any question or stop after the first block.
        </p>
      </Panel>

      <Panel className="space-y-6">
        {first && (
          <p role="status" className="text-sm text-ink-muted">
            First block ({first.block}): {first.outcome.correctCount} of {first.outcome.total} correct.
            Now sampling {READING_BLOCKS[blockIndex]?.label}.
          </p>
        )}
        {questions.map((q, qIdx) => (
          <fieldset key={q.id} className="space-y-3 bg-surface-low p-5">
            <legend className="font-serif text-xl text-ink">
              {qIdx + 1}. {q.prompt}
            </legend>
            <div className="flex flex-col gap-2">
              {q.options.map((opt, optIdx) => (
                <label
                  key={opt}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors focus-within:ring-2 focus-within:ring-primary',
                    answers[qIdx] === optIdx
                      ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                      : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                  )}
                >
                  <input
                    type="radio"
                    name={`sampler-q-${q.id}`}
                    value={optIdx}
                    checked={answers[qIdx] === optIdx}
                    onChange={() => setAnswer(qIdx, optIdx)}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => setOutcome(evaluateReadingSampler(block, answers))}>
            See suggested level
          </Button>
          <Button
            variant="ghost"
            onClick={() => selectBlock(first?.block ?? block)}
          >
            Reset sampler
          </Button>
        </div>

        {outcome && (
          <div role="status" className="space-y-4 bg-surface-mid p-5">
            <span className="label text-primary">
              {outcome.limitedEvidence ? 'Limited evidence' : `Suggested: ${suggestedLabel}`}
            </span>
            <p className="text-base text-ink">
              {result
                ? `Second block: ${outcome.correctCount} of ${outcome.total} correct. Try the ${result.label} shelf.`
                : outcome.message}
            </p>
            <div className="flex flex-wrap gap-3">
              {followUp && followUp.value !== block && (
                <Button
                  size="sm"
                  onClick={() => {
                    selectBlock(followUp.value);
                    setFirst({ block, outcome });
                  }}
                >
                  Try {followUp.label} sample
                </Button>
              )}
              {!outcome.limitedEvidence && (
                <Button size="sm" onClick={confirmSuggestion} loading={updateProfile.isPending}>
                  <Check className="size-4" aria-hidden />
                  Confirm {suggestedLabel}
                </Button>
              )}
              <ButtonLink href={`/library?level=${suggestedLevel}`} variant="secondary" size="sm">
                Browse {suggestedLevel} passages
              </ButtonLink>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}

export function ExploreScreen() {
  const [tab, setTab] = useState<ExploreTab>('atlas');

  return (
    <>
      <PageHeader
        eyebrow="Explore Levels"
        title="Find your starting point"
        description="Preview real tasks from Foundations to C2, compare the same story written at seven levels, or try an optional reading sampler."
      />

      <div className="mb-6 inline-flex flex-wrap gap-1 rounded-xl border border-outline/80 bg-surface-lowest p-1.5">
        {(
          [
            { id: 'atlas', label: 'Level atlas (Foundations–C2)', icon: Compass },
            { id: 'parallel', label: 'Same topic · 7 levels', icon: Layers },
            { id: 'sampler', label: 'Quick sampler', icon: Sparkles },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all',
              tab === id ? 'bg-surface-low text-primary shadow-xs ring-1 ring-outline/60' : 'text-ink-muted hover:text-ink',
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {tab === 'atlas' && <LevelAtlasTab />}
      {tab === 'parallel' && <ParallelTextsTab />}
      {tab === 'sampler' && <><QuickSamplerTab /><SpellingSampler /></>}

      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href="/library" variant="secondary" size="sm">
          <BookOpen className="size-4" aria-hidden />
          Open Library
        </ButtonLink>
        <ButtonLink href="/spelling" variant="ghost" size="sm">
          Open Spelling Studio
        </ButtonLink>
      </div>
    </>
  );
}

