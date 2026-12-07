'use client';

import type { FluencyRun } from '@readup/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, Mic, Play, Repeat, Square, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { PageHeader, Panel, StatTile } from '@/components/ui/data';
import { useIdentity } from '@/features/auth/auth-store';
import { speakEnglish } from '@/features/spelling/speak';
import { api, queryKeys } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  ORAL_PRACTICE_ITEMS,
  type OralPracticeItem,
  PHRASE_PACKS,
  type PhrasePack,
} from './fluency-data';
import { PaceAdvisorPanel } from './pace-advisor-panel';

function PhraseReadingSession({
  pack,
  onRecorded,
  onBack,
}: {
  pack: PhrasePack;
  onRecorded: (run: FluencyRun, synced: boolean) => void;
  onBack: () => void;
}) {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<'guided' | 'unguided' | 'transfer' | 'done'>('guided');
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [passNumber, setPassNumber] = useState(1);
  const [replays, setReplays] = useState(0);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [passTimes, setPassTimes] = useState<number[]>([]);
  const [transferPassed, setTransferPassed] = useState<boolean | null>(null);
  const startRef = useRef<number>(0);

  useEffect(() => {
    startRef.current = performance.now();
  }, [phase, passNumber]);

  const recordRun = useMutation({
    mutationFn: async (opts: { isTransfer: boolean; durationMs: number; correct: boolean; passNum: number }) => {
      const runId = `flu-${pack.id}-${opts.isTransfer ? 'transfer' : `p${opts.passNum}`}-${Date.now()}`;
      const payload = {
        runId,
        packId: pack.id,
        title: pack.title,
        band: pack.band,
        kind: 'PHRASE_REREAD' as const,
        passNumber: opts.passNum,
        durationMs: Math.round(opts.durationMs),
        replays,
        comprehensionCorrect: opts.correct,
        isTransfer: opts.isTransfer,
      };
      if (!identityReady) {
        return { run: { ...payload, id: runId, createdAt: new Date().toISOString() } satisfies FluencyRun, synced: false };
      }
      try {
        const saved = await api.fluency.recordRun(payload);
        return { run: saved, synced: true };
      } catch {
        return { run: { ...payload, id: runId, createdAt: new Date().toISOString() } satisfies FluencyRun, synced: false };
      }
    },
    onSuccess: ({ run, synced }) => {
      onRecorded(run, synced);
      void queryClient.invalidateQueries({ queryKey: queryKeys.fluency });
    },
  });

  const listenPhrase = () => {
    const text = pack.phrases[phraseIdx] ?? '';
    setReplays((r) => r + 1);
    setAudioNote(speakEnglish(text, 0.9));
  };

  const recordCompletedPass = () => {
    const elapsed = Math.max(500, performance.now() - startRef.current);
    const correct = pickedOption !== null ? pickedOption === pack.correctIndex : false;
    setPassTimes((prev) => [...prev, Math.round(elapsed)]);
    recordRun.mutate({ isTransfer: false, durationMs: elapsed, correct, passNum: passNumber });
  };

  const rereadGuided = () => {
    // Record the just-completed pass cleanly before starting another reread pass.
    recordCompletedPass();
    setPickedOption(null);
    setPassNumber((n) => n + 1);
    setPhraseIdx(0);
    setPhase('guided');
  };

  const finishUnguided = () => {
    if (pickedOption === null) return;
    recordCompletedPass();
    setPickedOption(null);
    setPhase('transfer');
  };

  const finishTransfer = () => {
    if (pickedOption === null) return;
    const elapsed = Math.max(500, performance.now() - startRef.current);
    const correct = pickedOption === pack.transferCorrectIndex;
    setTransferPassed(correct);
    recordRun.mutate({ isTransfer: true, durationMs: elapsed, correct, passNum: passNumber });
    setPhase('done');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Fluency Studio
        </Button>
        <span className="label text-primary">
          {pack.band} · Pass {passNumber} · {phase === 'transfer' ? 'Unseen transfer' : 'Phrase & repeated reading'}
        </span>
      </div>

      {phase === 'guided' && (
        <Panel className="space-y-5">
          <h2 className="font-serif text-2xl text-ink">{pack.title} — Guided Phrase Groups</h2>
          <p className="text-sm text-ink-muted">
            Read each natural phrase group silently or aloud (silent practice is fully supported). Move forward when ready.
          </p>

          <div className="flex flex-wrap gap-2 bg-surface-lowest p-5 font-serif text-2xl leading-relaxed">
            {pack.phrases.map((phrase, idx) => (
              <span
                key={idx}
                className={cn(
                  'px-2 py-1 transition-colors',
                  idx === phraseIdx
                    ? 'bg-primary/20 text-ink ring-1 ring-primary'
                    : idx < phraseIdx
                      ? 'text-ink-subtle'
                      : 'text-ink-muted',
                )}
              >
                {phrase}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={listenPhrase}>
                <Volume2 className="size-4" aria-hidden />
                Hear phrase ({replays} replays)
              </Button>
              {audioNote && <span className="text-xs text-ink-subtle">{audioNote}</span>}
            </div>
            {phraseIdx + 1 < pack.phrases.length ? (
              <Button onClick={() => setPhraseIdx((i) => i + 1)}>
                Next phrase
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setPhase('unguided');
                  setPickedOption(null);
                }}
              >
                Read full sentence (no guides)
              </Button>
            )}
          </div>
        </Panel>
      )}

      {phase === 'unguided' && (
        <Panel className="space-y-5">
          <span className="label text-primary">Pass {passNumber} · Unguided full sentence</span>
          <p className="bg-surface-lowest p-5 font-serif text-2xl leading-relaxed text-ink">
            {pack.phrases.join(' ')}
          </p>

          <fieldset className="space-y-2">
            <legend className="font-serif text-xl text-ink">{pack.meaningQuestion}</legend>
            <div className="space-y-2">
              {pack.meaningOptions.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={pickedOption === idx}
                  onClick={() => setPickedOption(idx)}
                  className={cn(
                    'block w-full px-4 py-3 text-left text-sm transition-colors',
                    pickedOption === idx
                      ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                      : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={rereadGuided}>
              <Repeat className="size-4" aria-hidden />
              Reread guided phrases
            </Button>
            <Button disabled={pickedOption === null} onClick={finishUnguided}>
              Continue to unseen transfer
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
        </Panel>
      )}

      {phase === 'transfer' && (
        <Panel className="space-y-5">
          <span className="label text-primary">Unseen transfer passage (scored separately)</span>
          <p className="bg-surface-lowest p-5 font-serif text-2xl leading-relaxed text-ink">
            {pack.transferSentence}
          </p>
          <fieldset className="space-y-2">
            <legend className="font-serif text-xl text-ink">{pack.transferQuestion}</legend>
            <div className="space-y-2">
              {pack.transferOptions.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={pickedOption === idx}
                  onClick={() => setPickedOption(idx)}
                  className={cn(
                    'block w-full px-4 py-3 text-left text-sm transition-colors',
                    pickedOption === idx
                      ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                      : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>
          <Button disabled={pickedOption === null} onClick={finishTransfer}>
            <Check className="size-4" aria-hidden />
            Finish phrase &amp; transfer check
          </Button>
        </Panel>
      )}

      {phase === 'done' && (
        <Panel className="space-y-4">
          <span className="label text-success">Phrase &amp; transfer runs recorded</span>
          <div className="grid gap-px bg-surface-mid sm:grid-cols-2">
            <div className="bg-surface-low p-4">
              <span className="label text-[0.65rem]">Repeated passage ({passNumber} pass)</span>
              <p className="mt-1 font-serif text-2xl text-ink">
                {passTimes[passTimes.length - 1] ? `${(passTimes[passTimes.length - 1]! / 1000).toFixed(1)}s` : 'Completed'}
              </p>
              <span className="text-xs text-ink-subtle">Replays used: {replays}</span>
            </div>
            <div className="bg-surface-low p-4">
              <span className="label text-[0.65rem] text-primary">Unseen transfer check</span>
              <p className="mt-1 font-serif text-2xl text-ink">
                {transferPassed ? 'Understood' : 'Review meaning'}
              </p>
              <span className="text-xs text-ink-subtle">Kept separate from familiar rereading gains</span>
            </div>
          </div>
          <Button onClick={onBack}>Back to Fluency Studio</Button>
        </Panel>
      )}
    </div>
  );
}

function OralPracticeSession({
  item,
  onRecorded,
  onBack,
}: {
  item: OralPracticeItem;
  onRecorded: (run: FluencyRun, synced: boolean) => void;
  onBack: () => void;
}) {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const queryClient = useQueryClient();
  const [recording, setRecording] = useState(false);
  const [micDenied, setMicDenied] = useState(false);
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const clipUrlRef = useRef<string | null>(null);
  const unmountedRef = useRef(false);
  const suppressClipRef = useRef(false);
  const submittedRunIdRef = useRef<string | null>(null);

  const releaseMedia = (suppressClip = false) => {
    if (suppressClip) suppressClipRef.current = true;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (!unmountedRef.current) setRecording(false);
  };

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      suppressClipRef.current = true;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (clipUrlRef.current) {
        URL.revokeObjectURL(clipUrlRef.current);
        clipUrlRef.current = null;
      }
    };
  }, []);

  const startRecording = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicDenied(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (unmountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      suppressClipRef.current = false;
      streamRef.current = stream;
      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        if (unmountedRef.current || suppressClipRef.current) {
          return;
        }
        const blob = new Blob(chunks, { type: 'audio/webm' });
        if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
        const url = URL.createObjectURL(blob);
        clipUrlRef.current = url;
        setClipUrl(url);
      };
      recorder.start();
      setRecording(true);
    } catch {
      if (!unmountedRef.current) {
        setMicDenied(true);
      }
      releaseMedia(true);
    }
  };

  const discardClip = () => {
    suppressClipRef.current = true;
    if (clipUrlRef.current) {
      URL.revokeObjectURL(clipUrlRef.current);
      clipUrlRef.current = null;
    }
    setClipUrl(null);
  };

  const submitMeaning = async () => {
    if (pickedOption === null || submitting || done) return;
    setSubmitting(true);
    const runId = submittedRunIdRef.current ?? `oral-${item.id}-${Date.now()}`;
    submittedRunIdRef.current = runId;

    const payload = {
      runId,
      packId: item.id,
      title: item.title,
      band: item.band,
      kind: 'ORAL_PRACTICE' as const,
      passNumber: 1,
      durationMs: 0,
      replays: 0,
      comprehensionCorrect: pickedOption === item.correctIndex,
      isTransfer: false,
    };

    try {
      let saved: FluencyRun;
      let synced = false;
      if (identityReady) {
        try {
          saved = await api.fluency.recordRun(payload);
          synced = true;
        } catch {
          saved = { ...payload, id: runId, createdAt: new Date().toISOString() };
        }
      } else {
        saved = { ...payload, id: runId, createdAt: new Date().toISOString() };
      }

      if (unmountedRef.current) return;
      onRecorded(saved, synced);
      void queryClient.invalidateQueries({ queryKey: queryKeys.fluency });
      discardClip();
      releaseMedia(true);
      setDone(true);
      toast.success('Oral practice reflection recorded (temporary clip discarded).');
    } finally {
      if (!unmountedRef.current) setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            discardClip();
            releaseMedia(true);
            onBack();
          }}
        >
          <ArrowLeft className="size-4" aria-hidden />
          Fluency Studio
        </Button>
        <span className="label text-primary">{item.band} · Private Oral Practice</span>
      </div>

      <Panel className="space-y-5">
        <h2 className="font-serif text-2xl text-ink">{item.title}</h2>
        <p className="bg-surface-lowest p-5 font-serif text-2xl leading-relaxed text-ink">{item.text}</p>
        <p className="text-xs text-ink-muted">{item.pauseCues}</p>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" size="sm" onClick={() => speakEnglish(item.text, 0.9)}>
            <Volume2 className="size-4" aria-hidden />
            Hear model
          </Button>
          {!micDenied && (
            !recording ? (
              <Button variant="secondary" size="sm" onClick={() => void startRecording()}>
                <Mic className="size-4" aria-hidden />
                Record privately on device
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={() => releaseMedia(false)}>
                <Square className="size-4" aria-hidden />
                Stop recording
              </Button>
            )
          )}
        </div>

        {recording && (
          <p role="status" className="text-xs text-primary">
            Recording locally on this device (nothing is uploaded). Click Stop recording when finished.
          </p>
        )}

        {micDenied && (
          <p role="status" className="bg-surface-mid px-4 py-3 text-sm text-ink-muted">
            Microphone access is off—no problem. Practise reading aloud or silently alongside the model, then answer below.
          </p>
        )}

        {clipUrl && (
          <div className="flex flex-wrap items-center gap-3 bg-surface-mid p-4">
            <Play className="size-4 text-primary" aria-hidden />
            <audio controls src={clipUrl} className="max-w-full" />
            <Button variant="ghost" size="sm" onClick={discardClip}>
              <Trash2 className="size-4" aria-hidden />
              Discard clip
            </Button>
          </div>
        )}

        {!done ? (
          <fieldset className="space-y-3 border-t border-surface-high pt-4">
            <legend className="font-serif text-xl text-ink">{item.comprehensionQuestion}</legend>
            <div className="space-y-2">
              {item.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={pickedOption === idx}
                  onClick={() => setPickedOption(idx)}
                  className={cn(
                    'block w-full px-4 py-3 text-left text-sm transition-colors',
                    pickedOption === idx
                      ? 'bg-surface-high text-ink shadow-[inset_2px_0_0_var(--color-primary)]'
                      : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
            <Button disabled={pickedOption === null || submitting} loading={submitting} onClick={() => void submitMeaning()}>
              <Check className="size-4" aria-hidden />
              Finish oral practice
            </Button>
          </fieldset>
        ) : (
          <div className="space-y-3 border-t border-surface-high pt-4">
            <p className="text-sm text-success">
              Session complete. Your accent is never graded—meaning and phrasing rhythm are what matter.
            </p>
            <Button onClick={onBack}>Back to Fluency Studio</Button>
          </div>
        )}
      </Panel>
    </div>
  );
}

export function FluencyScreen() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const summary = useQuery({
    queryKey: queryKeys.fluency,
    queryFn: api.fluency.summary,
    enabled: identityReady,
    staleTime: 3 * 60_000,
  });

  const [unsavedRuns, setUnsavedRuns] = useState<FluencyRun[]>([]);
  const [active, setActive] = useState<
    | { kind: 'phrase'; pack: PhrasePack }
    | { kind: 'oral'; item: OralPracticeItem }
    | null
  >(null);

  const handleRecorded = (run: FluencyRun, synced: boolean) => {
    if (!synced) {
      setUnsavedRuns((prev) =>
        prev.some((r) => r.runId === run.runId) ? prev : [run, ...prev],
      );
    }
  };

  if (active?.kind === 'phrase') {
    return (
      <PhraseReadingSession
        pack={active.pack}
        onRecorded={handleRecorded}
        onBack={() => setActive(null)}
      />
    );
  }
  if (active?.kind === 'oral') {
    return (
      <OralPracticeSession
        item={active.item}
        onRecorded={handleRecorded}
        onBack={() => setActive(null)}
      />
    );
  }

  const serverRecentIds = new Set((summary.data?.recent ?? []).map((r) => r.runId));
  const pendingFallbackRuns = unsavedRuns.filter((r) => !serverRecentIds.has(r.runId));

  const repeatedCount =
    (summary.data?.repeatedRuns ?? 0) +
    pendingFallbackRuns.filter((r) => r.kind === 'PHRASE_REREAD' && !r.isTransfer).length;
  const transferCount =
    (summary.data?.transferRuns ?? 0) +
    pendingFallbackRuns.filter((r) => r.isTransfer).length;
  const oralCount =
    (summary.data?.oralRuns ?? 0) +
    pendingFallbackRuns.filter((r) => r.kind === 'ORAL_PRACTICE').length;

  return (
    <>
      <PageHeader
        eyebrow="Fluency Studio"
        title="Phrase reading &amp; oral rehearsal"
        description="Build natural reading rhythm with phrase groups, separate familiar rereading gains from unseen transfer passages, and try optional private on-device recording."
      />

      <div className="mb-4 grid grid-cols-3 gap-4">
        <StatTile label="Repeated passes" value={repeatedCount} hint="Familiar phrase practice" />
        <StatTile label="Unseen transfers" value={transferCount} hint="Separate fresh-text checks" accent />
        <StatTile label="Oral rehearsals" value={oralCount} hint="Private self-listening" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel className="space-y-4">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Phrase reading &amp; rereading</h2>
          <p className="text-sm text-ink-muted">
            Read meaningful clause groups, replay models when helpful, then test comprehension on an unseen transfer sentence.
          </p>
          <div className="space-y-2">
            {PHRASE_PACKS.map((pack) => (
              <div key={pack.id} className="flex items-center justify-between gap-4 rounded-xl border border-outline bg-surface-lowest p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{pack.band}</span>
                  <p className="font-sans font-semibold text-ink">{pack.title}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActive({ kind: 'phrase', pack })}>
                  Practise
                </Button>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="space-y-4">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Optional private oral practice</h2>
          <p className="text-sm text-ink-muted">
            Listen to a model, optionally record locally to hear your own pauses (or continue silently if mic is off), then answer a meaning check.
          </p>
          <div className="space-y-2">
            {ORAL_PRACTICE_ITEMS.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 rounded-xl border border-outline bg-surface-lowest p-4">
                <div>
                  <span className="label text-[0.65rem] text-primary">{item.band}</span>
                  <p className="font-serif text-lg text-ink">{item.title}</p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setActive({ kind: 'oral', item })}>
                  Open
                </Button>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <PaceAdvisorPanel />
    </>
  );
}
