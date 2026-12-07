'use client';

import type { CreateComprehensionAttemptRequest } from '@readup/types';
import { ArrowLeft, Check, Eye } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { Textarea } from '@/components/ui/field';
import type { SummaryTask } from './comprehension-data';
import { createAttemptId } from './comprehension-sync';

export function SummaryLab({
  task,
  onSaveAttempt,
  onBack,
}: {
  task: SummaryTask;
  onSaveAttempt: (req: CreateComprehensionAttemptRequest) => Promise<'synced' | 'pending'>;
  onBack: () => void;
}) {
  const [v1Draft, setV1Draft] = useState('');
  const [v2Draft, setV2Draft] = useState('');
  const [openedScaffoldEarly, setOpenedScaffoldEarly] = useState(false);
  const [phase, setPhase] = useState<'draft' | 'revise' | 'done'>('draft');
  const [rubricChecks, setRubricChecks] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const lockDraftAndReview = () => {
    if (v1Draft.trim().length < 15) {
      toast.info('Write at least one concise sentence before opening the rubric.');
      return;
    }
    setV2Draft(v1Draft);
    setPhase('revise');
  };

  const checkedCount = task.requiredConcepts.filter((c) => rubricChecks[c.id]).length;

  const saveRevision = async () => {
    setSaving(true);
    const allMet = checkedCount === task.requiredConcepts.length;
    const supportMode = openedScaffoldEarly ? 'SUPPORTED' : 'INDEPENDENT';
    const status = await onSaveAttempt({
      attemptId: createAttemptId('sum'),
      activityType: 'SUMMARY',
      itemId: task.id,
      itemVersion: task.version,
      band: task.band,
      title: task.title,
      supportMode,
      passed: allMet,
      scoreLabel: `${checkedCount}/${task.requiredConcepts.length} rubric concepts`,
      details: {
        v1: v1Draft.trim(),
        v2: v2Draft.trim(),
        checkedConcepts: Object.keys(rubricChecks).filter((k) => rubricChecks[k]),
        revised: v2Draft.trim() !== v1Draft.trim(),
      },
    });
    setSaving(false);
    setPhase('done');
    toast.success(
      status === 'synced'
        ? 'Summary & revision saved to your profile.'
        : 'Saved locally—will sync when connected.',
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Comprehension Lab
        </Button>
        <span className="label text-primary">{task.band} · Summary &amp; Main Idea</span>
      </div>

      <Panel className="space-y-4">
        <h2 className="font-serif text-2xl text-ink">{task.title}</h2>
        <p className="bg-surface-lowest p-5 font-serif text-xl leading-relaxed text-ink">{task.passage}</p>
        <p className="text-xs text-ink-subtle">Fidelity note: {task.distortionWarning}</p>
      </Panel>

      {phase === 'draft' && (
        <Panel className="space-y-4">
          <label className="block space-y-2">
            <span className="label block">Step 1 · Draft a concise summary in your own words</span>
            <Textarea
              rows={4}
              value={v1Draft}
              onChange={(e) => setV1Draft(e.target.value)}
              placeholder="Write 1–3 sentences capturing the central claim and main support..."
            />
          </label>

          {openedScaffoldEarly && (
            <p className="bg-surface-mid px-4 py-3 text-sm text-ink-muted">
              <strong className="text-primary">Sentence scaffold:</strong> {task.scaffoldStarter}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={openedScaffoldEarly}
              onClick={() => setOpenedScaffoldEarly(true)}
            >
              <Eye className="size-4" aria-hidden />
              Show sentence scaffold
            </Button>
            <Button type="button" onClick={lockDraftAndReview}>
              Compare with rubric &amp; revise
            </Button>
          </div>
        </Panel>
      )}

      {phase === 'revise' && (
        <Panel className="space-y-5">
          <div className="space-y-2 bg-surface-mid p-4">
            <span className="label text-primary">Model summary (paraphrases are equally valid)</span>
            <p className="font-serif text-lg text-ink">{task.modelSummary}</p>
          </div>

          <div className="space-y-3">
            <span className="label block">Step 2 · Concept &amp; Fidelity Rubric (self-check)</span>
            {task.requiredConcepts.map((concept) => (
              <label key={concept.id} className="flex items-start gap-3 bg-surface-low p-3 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(rubricChecks[concept.id])}
                  onChange={(e) =>
                    setRubricChecks((prev) => ({ ...prev, [concept.id]: e.target.checked }))
                  }
                  className="mt-1"
                />
                <span>
                  <strong className="text-ink">{concept.label}</strong>
                  <span className="block text-xs text-ink-muted">{concept.explanation}</span>
                </span>
              </label>
            ))}
          </div>

          <label className="block space-y-2">
            <span className="label block">Step 3 · Optional revision (v2 saved alongside v1)</span>
            <Textarea
              rows={4}
              value={v2Draft}
              onChange={(e) => setV2Draft(e.target.value)}
            />
          </label>

          <Button onClick={() => void saveRevision()} loading={saving}>
            <Check className="size-4" aria-hidden />
            Save summary &amp; revision
          </Button>
        </Panel>
      )}

      {phase === 'done' && (
        <Panel className="space-y-4">
          <span className="label text-success">Summary saved with revision history</span>
          <div className="grid gap-px bg-surface-mid sm:grid-cols-2">
            <div className="bg-surface-low p-4">
              <span className="label text-[0.65rem]">Draft v1</span>
              <p className="mt-1 text-sm text-ink-muted">{v1Draft}</p>
            </div>
            <div className="bg-surface-low p-4">
              <span className="label text-[0.65rem] text-primary">Final v2</span>
              <p className="mt-1 text-sm text-ink">{v2Draft}</p>
            </div>
          </div>
          <p className="text-xs text-ink-subtle">
            Assessment: Self-review · {checkedCount}/{task.requiredConcepts.length} concepts ·{' '}
            {openedScaffoldEarly ? 'Supported composition' : 'Independent draft'}
          </p>
          <Button onClick={onBack}>Back to Comprehension Lab</Button>
        </Panel>
      )}
    </div>
  );
}

