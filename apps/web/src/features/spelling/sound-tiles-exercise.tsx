'use client';

import { ArrowLeft, BookmarkPlus, Check, Eye, RotateCcw, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { cn } from '@/lib/utils';
import { speakEnglish } from './speak';
import type { SoundTileItem } from './spelling-data';
import { useSpellingStore } from './spelling-store';

export function SoundTilesExercise({
  item,
  onBack,
}: {
  item: SoundTileItem;
  onBack: () => void;
}) {
  const variety = useSpellingStore((s) => s.variety);
  const recordPracticeOutcome = useSpellingStore((s) => s.recordPracticeOutcome);
  const markCompleted = useSpellingStore((s) => s.markCompleted);
  const saveToNotebook = useSpellingStore((s) => s.saveToNotebook);

  const [stage, setStage] = useState<'main' | 'transfer' | 'done'>('main');
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [missed, setMissed] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [repairCount, setRepairCount] = useState(0);
  const [attemptSeq, setAttemptSeq] = useState(1);
  const [transitioning, setTransitioning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const targetWord = stage === 'transfer' ? item.transferWord : item.word;
  const boxes = stage === 'transfer' ? item.transferBoxes : item.boxes;
  const tiles = stage === 'transfer' ? item.transferTiles : item.tiles;
  const sentence = stage === 'transfer' ? item.transferSentence : item.sentence;

  const placed = pickedIndices.map((idx) => tiles[idx] ?? '');

  const playWord = (slow = false) => {
    const err = speakEnglish(targetWord, slow ? 0.72 : 0.92, (asyncErr) => setAudioNote(asyncErr));
    setAudioNote(err);
  };

  const selectTile = (tileIndex: number) => {
    if (transitioning || placed.length >= boxes.length || pickedIndices.includes(tileIndex)) return;
    setPickedIndices([...pickedIndices, tileIndex]);
    setFeedback(null);
  };

  const undo = () => {
    if (transitioning) return;
    setPickedIndices(pickedIndices.slice(0, -1));
    setFeedback(null);
  };

  const revealModel = () => {
    if (transitioning) return;
    setRevealed(true);
    setMissed(true);
    setFeedback(`Model spelling: ${boxes.join(' + ')} = ${targetWord}. Clear and build it yourself to finish.`);
  };

  const check = () => {
    if (transitioning || placed.length !== boxes.length) return;
    const mismatchIndex = boxes.findIndex((expected, i) => placed[i] !== expected);
    if (mismatchIndex === -1) {
      setTransitioning(true);
      const attemptId = `${item.id}:${stage}:${attemptSeq}`;
      if (!missed && !revealed) {
        recordPracticeOutcome(attemptId, 'first-try');
        setFirstTryCount((c) => c + 1);
      } else {
        recordPracticeOutcome(attemptId, 'repair');
        setRepairCount((c) => c + 1);
      }
      setFeedback(`Correct! ${boxes.join(' + ')} spells “${targetWord}”.`);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setTransitioning(false);
        if (stage === 'main') {
          setStage('transfer');
          setPickedIndices([]);
          setMissed(false);
          setRevealed(false);
          setFeedback(null);
          setAttemptSeq((n) => n + 1);
        } else {
          markCompleted('tile', item.id);
          setStage('done');
        }
      }, 650);
    } else {
      setMissed(true);
      setFeedback(
        `Check sound box ${mismatchIndex + 1} (${placed[mismatchIndex]}). Try removing or replacing that sound group.`,
      );
    }
  };

  const saveCard = (word: string, prompt: string, hint: string) => {
    saveToNotebook({
      word,
      variety,
      band: item.band,
      patternHint: hint,
      reviewPrompt: prompt,
      acceptedForms: [word],
      outcome: missed || revealed ? 'repair' : 'independent',
    });
    toast.success(`“${word}” saved to your Spelling Notebook.`);
  };

  if (stage === 'done') {
    return (
      <Panel className="mx-auto flex max-w-2xl flex-col gap-6">
        <span className="label text-success">Sound-to-print complete</span>
        <h2 className="font-serif text-3xl text-ink">
          Mapped {item.word} and transfer word {item.transferWord}
        </h2>
        <div className="grid grid-cols-2 gap-px bg-surface-mid">
          <div className="bg-surface-low p-4">
            <span className="label block">First tries</span>
            <span className="font-serif text-3xl text-ink">{firstTryCount}</span>
          </div>
          <div className="bg-surface-low p-4">
            <span className="label block">Supported repairs</span>
            <span className="font-serif text-3xl text-ink">{repairCount}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              saveCard(
                item.transferWord,
                item.transferSentence.replace(new RegExp(item.transferWord, 'i'), '___'),
                `Sound boxes: ${item.transferBoxes.join(' + ')}`,
              )
            }
          >
            <BookmarkPlus className="size-4" aria-hidden />
            Save “{item.transferWord}” to notebook
          </Button>
          <Button onClick={onBack}>Back to Spelling Studio</Button>
        </div>
      </Panel>
    );
  }

  return (
    <Panel className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          Studio
        </Button>
        <span className="label text-primary">
          {stage === 'transfer' ? 'Unseen transfer word' : 'Sound boxes & tiles'}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm text-ink-muted">
          {stage === 'main' ? item.meaning : 'Now apply the same sound-to-print skill to a fresh word.'}
        </p>
        <p className="font-serif text-xl text-ink">
          {sentence.replace(new RegExp(`\\b${targetWord}\\b`, 'i'), '___')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => playWord(false)}>
          <Volume2 className="size-4" aria-hidden />
          Listen
        </Button>
        <Button variant="ghost" size="sm" onClick={() => playWord(true)}>
          Slower
        </Button>
        {audioNote && <span className="text-xs text-ink-subtle">{audioNote}</span>}
      </div>

      <div className="flex flex-wrap gap-3" aria-label="Sound boxes">
        {boxes.map((expected, idx) => {
          const val = placed[idx];
          const isMismatch = Boolean(feedback && val && val !== expected && !feedback.startsWith('Correct'));
          return (
            <div
              key={idx}
              className={cn(
                'flex h-16 min-w-16 items-center justify-center border px-4 font-serif text-2xl transition-colors',
                val
                  ? isMismatch
                    ? 'border-error bg-error-container text-error'
                    : 'border-primary bg-surface-high text-ink'
                  : 'border-outline/50 bg-surface-lowest text-ink-subtle',
              )}
            >
              {val ?? idx + 1}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Letter and digraph tiles">
        {tiles.map((tile, idx) => {
          const used = pickedIndices.includes(idx);
          return (
            <Button
              key={`${tile}-${idx}`}
              variant="secondary"
              disabled={transitioning || used || placed.length >= boxes.length}
              onClick={() => selectTile(idx)}
              className="min-w-14 font-serif text-xl lowercase"
            >
              {tile}
            </Button>
          );
        })}
      </div>

      {feedback && (
        <p
          role="status"
          className={cn(
            'px-4 py-3 text-sm',
            feedback.startsWith('Correct')
              ? 'bg-success-container text-success'
              : 'bg-surface-mid text-ink',
          )}
        >
          {feedback}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={undo} disabled={transitioning || pickedIndices.length === 0}>
            <RotateCcw className="size-4" aria-hidden />
            Undo
          </Button>
          <Button variant="ghost" size="sm" onClick={revealModel} disabled={transitioning || revealed}>
            <Eye className="size-4" aria-hidden />
            Show spelling
          </Button>
        </div>
        <Button onClick={check} disabled={transitioning || placed.length !== boxes.length}>
          <Check className="size-4" aria-hidden />
          Check
        </Button>
      </div>
    </Panel>
  );
}

