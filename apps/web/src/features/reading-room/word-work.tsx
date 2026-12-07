'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Lesson } from './lessons';

const SPANISH_GLOSSES: Record<string, string> = {
  mat: 'Una alfombrilla que se coloca en el suelo.',
  sun: 'La estrella que nos da luz durante el día.',
  cup: 'Una taza que se usa para beber.',
  fish: 'Un animal con aletas que vive en el agua.',
  shop: 'Una tienda donde se compran cosas.',
  frog: 'Una rana, un animal que salta y comienza su vida como renacuajo.',
};

export function WordWork({ lesson }: { lesson: Lesson }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState('');
  const [complete, setComplete] = useState(false);
  const [showGloss, setShowGloss] = useState(false);
  const choices = lesson.parts.map((part, index) => ({ part, index })).reverse();
  return (
    <div className="space-y-3">
      <Button variant="ghost" aria-expanded={showGloss} onClick={() => setShowGloss(!showGloss)}>
        {showGloss ? 'Hide Spanish meaning' : 'Show Spanish meaning'}
      </Button>
      {showGloss && <p lang="es">{SPANISH_GLOSSES[lesson.id]}</p>}
      <details className="bg-surface-mid p-4">
        <summary>Practise putting the sound groups in order</summary>
        <p className="my-3">
          Build “{lesson.word}” from left to right. Each tile stands for one sound.
        </p>
        <p aria-live="polite" className="my-3 text-xl">
          {picked.map((i) => lesson.parts[i]).join(' · ') || 'Choose the first group.'}
        </p>
        <div className="flex flex-wrap gap-2">
          {choices.map(({ part, index }) => (
            <Button
              key={index}
              disabled={picked.includes(index) || complete}
              variant="secondary"
              onClick={() => {
                setPicked([...picked, index]);
                setResult('');
              }}
            >
              {part}
            </Button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            disabled={!picked.length || complete}
            variant="ghost"
            onClick={() => {
              setPicked(picked.slice(0, -1));
              setResult('');
            }}
          >
            Undo group
          </Button>
          <Button
            disabled={complete || picked.length !== choices.length}
            onClick={() => {
              const mismatch = picked.findIndex((id, i) => lesson.parts[id] !== lesson.parts[i]);
              setComplete(mismatch === -1);
              setResult(
                mismatch === -1
                  ? `Correct. Blend the groups to read ${lesson.word}.`
                  : `Listen to the model again. Group ${mismatch + 1} is “${lesson.parts[mismatch]}”. Undo to change the order.`
              );
            }}
          >
            Check groups
          </Button>
        </div>
        <p role="status">{result}</p>
      </details>
    </div>
  );
}
