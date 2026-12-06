'use client';

import { ArrowLeft, ArrowRight, BookmarkPlus, Check, CheckCircle2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { Input } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import {
  type ContextChoiceItem,
  evaluateProofread,
  type ProofreadPassage,
  type ProofreadResult,
} from './spelling-data';
import { useSpellingStore } from './spelling-store';

export function ContextChoiceExercise({
  item,
  onBack,
}: {
  item: ContextChoiceItem;
  onBack: () => void;
}) {
  const variety = useSpellingStore((s) => s.variety);
  const recordPracticeOutcome = useSpellingStore((s) => s.recordPracticeOutcome);
  const saveToNotebook = useSpellingStore((s) => s.saveToNotebook);

  const [phase, setPhase] = useState<'choice' | 'recall' | 'done'>('choice');
  const [selected, setSelected] = useState<string | null>(null);
  const [missedChoice, setMissedChoice] = useState(false);
  const [choiceFeedback, setChoiceFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [typed, setTyped] = useState('');
  const [missedRecall, setMissedRecall] = useState(false);
  const [recallFeedback, setRecallFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const choose = (opt: string) => {
    setSelected(opt);
    if (opt === item.correctOption) {
      setChoiceFeedback({
        ok: true,
        text: `Correct: “${item.correctOption}”. Clue: “${item.clueWord}”. ${item.explanation}`,
      });
      recordPracticeOutcome(`${item.id}:choice`, missedChoice ? 'repair' : 'first-try');
    } else {
      setMissedChoice(true);
      setChoiceFeedback({
        ok: false,
        text: `Not “${opt}”. Look at the clue “${item.clueWord}”: ${item.explanation}`,
      });
    }
  };

  const checkRecall = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = typed.trim().toLowerCase();
    if (cleaned === item.recallTarget.toLowerCase()) {
      recordPracticeOutcome(`${item.id}:recall`, missedRecall ? 'repair' : 'first-try');
      setRecallFeedback({
        ok: true,
        text: `Correct recall: “${item.recallTarget}”.`,
      });
      setPhase('done');
    } else {
      setMissedRecall(true);
      setRecallFeedback({
        ok: false,
        text: `Compare the contrast notes above and check the spelling of “${item.recallTarget}”.`,
      });
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Studio
        </Button>
        <span className="label text-primary">{item.band} · Homophones & context</span>
      </div>

      <Panel className="grid gap-4 sm:grid-cols-2">
        {item.contrastPair.map((heading, idx) => (
          <div key={heading} className="bg-surface-mid p-4">
            <h3 className="label text-primary">{heading}</h3>
            <p className="mt-2 font-serif text-lg text-ink">{item.contrastNotes[idx]}</p>
          </div>
        ))}
      </Panel>

      {phase === 'choice' && (
        <Panel className="flex flex-col gap-5">
          <span className="label">Step 1 · Choose the right word for the clue</span>
          <p className="font-serif text-2xl text-ink">{item.sentenceWithBlank}</p>
          <div className="flex flex-wrap gap-3">
            {item.options.map((opt) => (
              <Button
                key={opt}
                variant={selected === opt ? 'primary' : 'secondary'}
                onClick={() => choose(opt)}
                disabled={Boolean(choiceFeedback?.ok)}
              >
                {opt}
              </Button>
            ))}
          </div>
          {choiceFeedback && (
            <p
              role="status"
              className={cn(
                'px-4 py-3 text-sm',
                choiceFeedback.ok ? 'bg-success-container text-success' : 'bg-surface-mid text-ink',
              )}
            >
              {choiceFeedback.text}
            </p>
          )}
          {choiceFeedback?.ok && (
            <div>
              <Button onClick={() => setPhase('recall')}>
                Next: typed recall
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
          )}
        </Panel>
      )}

      {phase === 'recall' && (
        <Panel className="flex flex-col gap-5">
          <span className="label">Step 2 · Type the word in a new sentence</span>
          <p className="font-serif text-2xl text-ink">{item.recallSentence}</p>
          <form onSubmit={checkRecall} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1">
              <span className="label mb-2 block">Missing word</span>
              <Input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                placeholder="Type the word"
              />
            </label>
            <Button type="submit">
              <Check className="size-4" aria-hidden />
              Check
            </Button>
          </form>
          {recallFeedback && (
            <p role="status" className="bg-surface-mid px-4 py-3 text-sm text-ink">
              {recallFeedback.text}
            </p>
          )}
        </Panel>
      )}

      {phase === 'done' && (
        <Panel className="flex flex-col gap-5">
          <span className="label text-success">Context & recall complete</span>
          <p className="text-sm text-ink-muted">
            {recallFeedback?.text} You separated meaning recognition from written spelling.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                saveToNotebook({
                  word: item.recallTarget,
                  variety,
                  band: item.band,
                  patternHint: item.explanation,
                  reviewPrompt: item.recallSentence,
                  acceptedForms: [item.recallTarget],
                  outcome: missedRecall ? 'repair' : 'independent',
                });
                toast.success(`“${item.recallTarget}” saved to your Spelling Notebook.`);
              }}
            >
              <BookmarkPlus className="size-4" aria-hidden />
              Save “{item.recallTarget}” to notebook
            </Button>
            <Button onClick={onBack}>Back to Spelling Studio</Button>
          </div>
        </Panel>
      )}
    </div>
  );
}

export function ProofreadExercise({
  passage,
  onBack,
}: {
  passage: ProofreadPassage;
  onBack: () => void;
}) {
  const variety = useSpellingStore((s) => s.variety);
  const markCompleted = useSpellingStore((s) => s.markCompleted);
  const saveToNotebook = useSpellingStore((s) => s.saveToNotebook);

  const [activeToken, setActiveToken] = useState<number | null>(null);
  const [draftEdit, setDraftEdit] = useState('');
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [result, setResult] = useState<ProofreadResult | null>(null);

  const openToken = (idx: number) => {
    if (result) return;
    setActiveToken(idx);
    setDraftEdit(edits[idx] ?? passage.tokens[idx] ?? '');
  };

  const applyEdit = (e: FormEvent) => {
    e.preventDefault();
    if (activeToken === null) return;
    const trimmed = draftEdit.trim();
    const orig = passage.tokens[activeToken] ?? '';
    setEdits((prev) => {
      const next = { ...prev };
      if (!trimmed || trimmed === orig) {
        delete next[activeToken];
      } else {
        next[activeToken] = trimmed;
      }
      return next;
    });
    setActiveToken(null);
  };

  const submitProofread = (forceClean = false) => {
    const submittedEdits = forceClean ? {} : edits;
    if (forceClean) setEdits({});
    const graded = evaluateProofread(passage, submittedEdits);
    setResult(graded);
    setActiveToken(null);
    if (graded.missed.length === 0 && graded.unnecessaryEdits.length === 0) {
      markCompleted('proofread', passage.id);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Studio
        </Button>
        <span className="label text-primary">{passage.band} · Proofreading</span>
      </div>

      <Panel className="flex flex-col gap-5">
        <div>
          <h2 className="font-serif text-2xl text-ink">{passage.title}</h2>
          <p className="mt-1 text-sm text-ink-muted">{passage.instruction}</p>
        </div>

        <div className="flex flex-wrap gap-x-2 gap-y-3 bg-surface-lowest p-5 font-serif text-2xl leading-relaxed">
          {passage.tokens.map((token, idx) => {
            const edited = edits[idx];
            const isSelected = activeToken === idx;
            return (
              <button
                key={idx}
                type="button"
                disabled={Boolean(result)}
                onClick={() => openToken(idx)}
                className={cn(
                  'px-1.5 py-0.5 transition-colors',
                  edited
                    ? 'bg-primary/20 text-primary underline decoration-primary'
                    : 'text-ink hover:bg-surface-high',
                  isSelected && 'ring-2 ring-primary',
                )}
              >
                {edited ?? token}
              </button>
            );
          })}
        </div>

        {activeToken !== null && !result && (
          <form onSubmit={applyEdit} className="flex flex-col gap-3 bg-surface-mid p-4 sm:flex-row sm:items-end">
            <label className="flex-1">
              <span className="label mb-2 block">
                Edit “{passage.tokens[activeToken]}”
              </span>
              <Input
                value={draftEdit}
                onChange={(e) => setDraftEdit(e.target.value)}
                autoFocus
                spellCheck={false}
              />
            </label>
            <div className="flex gap-2">
              <Button type="submit" size="sm">
                Apply edit
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEdits((prev) => {
                    const next = { ...prev };
                    delete next[activeToken];
                    return next;
                  });
                  setActiveToken(null);
                }}
              >
                Keep original
              </Button>
            </div>
          </form>
        )}

        {!result ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="secondary" type="button" onClick={() => submitProofread(true)}>
              <CheckCircle2 className="size-4" aria-hidden />
              Looks correct
            </Button>
            <Button type="button" onClick={() => submitProofread(false)}>
              <Check className="size-4" aria-hidden />
              Submit edits ({Object.keys(edits).length})
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 border-t border-surface-high pt-4">
            {result.cleanAccepted ? (
              <p className="bg-success-container px-4 py-3 text-sm text-success">
                Accurate review! No errors were present and you made no unnecessary changes.
              </p>
            ) : (
              <div className="grid gap-px bg-surface-mid sm:grid-cols-3">
                <div className="bg-surface-low p-4">
                  <span className="label block">Caught</span>
                  <span className="font-serif text-3xl text-success">{result.caught.length}</span>
                </div>
                <div className="bg-surface-low p-4">
                  <span className="label block">Missed</span>
                  <span className="font-serif text-3xl text-error">{result.missed.length}</span>
                </div>
                <div className="bg-surface-low p-4">
                  <span className="label block">Unnecessary edits</span>
                  <span className="font-serif text-3xl text-primary">{result.unnecessaryEdits.length}</span>
                </div>
              </div>
            )}

            {result.caught.map((err) => (
              <div key={err.tokenIndex} className="flex items-start gap-2 text-sm text-success">
                <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  Fixed “{passage.tokens[err.tokenIndex]}” → “{err.expected[0]}”. {err.rationale}
                </span>
              </div>
            ))}

            {result.missed.map((err) => (
              <div key={err.tokenIndex} className="flex flex-wrap items-center justify-between gap-2 text-sm text-error">
                <span className="flex items-start gap-2">
                  <X className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    Missed “{passage.tokens[err.tokenIndex]}” (expected “{err.expected[0]}”). {err.rationale}
                  </span>
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const target = err.expected[0] ?? '';
                    saveToNotebook({
                      word: target,
                      variety,
                      band: passage.band,
                      patternHint: err.rationale,
                      reviewPrompt: passage.tokens
                        .map((t, i) => (i === err.tokenIndex ? '___' : t))
                        .join(' '),
                      acceptedForms: err.expected,
                      outcome: 'missed',
                    });
                    toast.success(`“${target}” saved to your Spelling Notebook.`);
                  }}
                >
                  <BookmarkPlus className="size-4" aria-hidden />
                  Save “{err.expected[0]}”
                </Button>
              </div>
            ))}

            {result.unnecessaryEdits.map((un) => (
              <div key={un.tokenIndex} className="flex items-start gap-2 text-sm text-primary">
                <X className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  Unnecessary change: “{un.original}” was already valid (you proposed “{un.proposed}”).
                </span>
              </div>
            ))}

            {passage.protectedNote && <p className="text-xs text-ink-subtle">{passage.protectedNote}</p>}

            <div>
              <Button onClick={onBack}>Back to Spelling Studio</Button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}

