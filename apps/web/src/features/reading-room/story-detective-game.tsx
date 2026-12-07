'use client';

import { Check, HelpCircle, Pin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { cn } from '@/lib/utils';
import { useDeviceBest } from './device-record';
import { focusHeading } from './focus-heading';
import {
  DETECTIVE_CASES,
  type DetectiveCase,
  type DetectiveEvaluation,
  evaluateDetectiveCase,
} from './game-packs';

interface SavedCaseDraft {
  conclusionId: string | null;
  pinnedIds: string[];
  hintUsed: boolean;
}

const DRAFT_KEY_PREFIX = 'readup:detective:v1:';

function loadDraft(caseId: string): SavedCaseDraft {
  try {
    const raw = window.localStorage.getItem(`${DRAFT_KEY_PREFIX}${caseId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedCaseDraft>;
      return {
        conclusionId: typeof parsed.conclusionId === 'string' ? parsed.conclusionId : null,
        pinnedIds: Array.isArray(parsed.pinnedIds) ? parsed.pinnedIds : [],
        hintUsed: Boolean(parsed.hintUsed),
      };
    }
  } catch {
    // Storage restricted; keep in-memory default
  }
  return { conclusionId: null, pinnedIds: [], hintUsed: false };
}

function saveDraft(caseId: string, draft: SavedCaseDraft) {
  try {
    window.localStorage.setItem(`${DRAFT_KEY_PREFIX}${caseId}`, JSON.stringify(draft));
  } catch {
    // Ignore when storage is blocked
  }
}

function CaseBoard({
  caseItem,
  onSolved,
}: {
  caseItem: DetectiveCase;
  onSolved: (hintUsed: boolean) => void;
}) {
  const [draft, setDraft] = useState<SavedCaseDraft>(() => loadDraft(caseItem.id));
  const [evaluation, setEvaluation] = useState<DetectiveEvaluation | null>(null);
  const [showHint, setShowHint] = useState(draft.hintUsed);

  useEffect(() => {
    saveDraft(caseItem.id, draft);
  }, [caseItem.id, draft]);

  const solved = evaluation?.status === 'solved';

  const togglePin = (sentenceId: string) => {
    if (solved) return;
    setEvaluation(null);
    setDraft((prev) => ({
      ...prev,
      pinnedIds: prev.pinnedIds.includes(sentenceId)
        ? prev.pinnedIds.filter((id) => id !== sentenceId)
        : [...prev.pinnedIds, sentenceId],
    }));
  };

  const chooseConclusion = (id: string) => {
    if (solved) return;
    setEvaluation(null);
    setDraft((prev) => ({ ...prev, conclusionId: id }));
  };

  const revealHint = () => {
    setShowHint(true);
    setDraft((prev) => ({ ...prev, hintUsed: true }));
  };

  const checkCase = () => {
    const res = evaluateDetectiveCase(caseItem, draft.conclusionId, draft.pinnedIds);
    setEvaluation(res);
    if (res.status === 'solved') {
      onSolved(draft.hintUsed);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="label text-primary">{caseItem.band} · Story Detective</span>
        <h3 ref={focusHeading} tabIndex={-1} className="mt-1 font-serif text-2xl text-ink">
          {caseItem.title}
        </h3>
        <p className="mt-2 text-base text-ink-muted">{caseItem.question}</p>
      </div>

      <div className="space-y-2">
        <span className="label block">1. Pin the sentence(s) that prove your answer</span>
        <ul className="space-y-2">
          {caseItem.sentences.map((s, idx) => {
            const pinned = draft.pinnedIds.includes(s.id);
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-pressed={pinned}
                  disabled={solved}
                  onClick={() => togglePin(s.id)}
                  className={cn(
                    'flex w-full items-start gap-3 p-4 text-left transition-colors',
                    pinned
                      ? 'bg-surface-high text-ink ring-1 ring-primary'
                      : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                  )}
                >
                  <Pin
                    className={cn('mt-1 size-4 shrink-0', pinned ? 'text-primary' : 'text-ink-subtle')}
                    aria-hidden
                  />
                  <span className="font-serif text-lg">
                    <span className="mr-2 font-mono text-xs text-ink-subtle">[{idx + 1}]</span>
                    {s.text}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <fieldset className="space-y-2">
        <legend className="label mb-2 block">2. Choose the conclusion supported by your clues</legend>
        <div className="space-y-2">
          {caseItem.conclusions.map((c) => {
            const checked = draft.conclusionId === c.id;
            return (
              <label
                key={c.id}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all focus-within:ring-2 focus-within:ring-primary',
                  solved ? 'cursor-default opacity-80' : 'cursor-pointer',
                  checked
                    ? 'border-primary bg-primary/[0.05] text-ink ring-1 ring-primary/25'
                    : 'border-outline/80 bg-surface-mid/60 text-ink-muted hover:border-ink-subtle/60 hover:bg-surface-mid hover:text-ink',
                )}
              >
                <input
                  type="radio"
                  name={`detective-conclusion-${caseItem.id}`}
                  value={c.id}
                  checked={checked}
                  disabled={solved}
                  onChange={() => chooseConclusion(c.id)}
                  className="size-4 shrink-0 accent-primary"
                />
                <span>{c.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {showHint && (
        <p className="bg-surface-mid px-4 py-3 text-sm text-ink-muted">
          <strong className="text-primary">Detective hint:</strong> {caseItem.hint}
        </p>
      )}

      {evaluation && (
        <p
          role="status"
          className={cn(
            'px-4 py-3 text-sm',
            evaluation.status === 'solved'
              ? 'bg-success-container text-success'
              : 'bg-surface-mid text-ink',
          )}
        >
          {evaluation.status === 'solved' ? evaluation.explanation : evaluation.message}
        </p>
      )}

      {!solved && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={revealHint}>
            <HelpCircle className="size-4" aria-hidden />
            Hint
          </Button>
          <Button type="button" onClick={checkCase}>
            <Check className="size-4" aria-hidden />
            Check case
          </Button>
        </div>
      )}
    </div>
  );
}

export function StoryDetectiveGame({ onExit }: { onExit: () => void }) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const { best, record } = useDeviceBest('game:detective', DETECTIVE_CASES.length);
  const activeCase = DETECTIVE_CASES[caseIndex]!;

  return (
    <Panel className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">
          Cases solved independently: {best >= 0 ? `${best} of ${DETECTIVE_CASES.length}` : '0'}
        </span>
        <div className="flex flex-wrap gap-2">
          {DETECTIVE_CASES.map((c, idx) => (
            <Button
              key={c.id}
              size="sm"
              variant={idx === caseIndex ? 'primary' : 'secondary'}
              onClick={() => setCaseIndex(idx)}
            >
              {c.title}
            </Button>
          ))}
        </div>
      </div>

      <CaseBoard
        key={activeCase.id}
        caseItem={activeCase}
        onSolved={(hintUsed) => {
          if (!hintUsed && !solvedIds.includes(activeCase.id)) {
            const next = [...solvedIds, activeCase.id];
            setSolvedIds(next);
            record(next.length);
          }
        }}
      />

      <div className="flex flex-wrap gap-3 border-t border-surface-high pt-4">
        <Button variant="ghost" size="sm" onClick={onExit}>
          Choose a game
        </Button>
      </div>
    </Panel>
  );
}

