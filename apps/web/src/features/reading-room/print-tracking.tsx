'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';

const LINES = ['I see rain.', 'Sam sat on a mat.'];

export function PrintTracking() {
  const [line, setLine] = useState(0);
  const [expected, setExpected] = useState(0);
  const [feedback, setFeedback] = useState('');
  const words = LINES[line].split(' ');
  return (
    <div role="region" aria-label="Print tracking">
      <Panel className="space-y-4">
        <h2 className="font-serif text-2xl">Follow the words</h2>
        <p>
          Start on the left. Choose each word in reading order. At the end of a line, continue on
          the next line.
        </p>
        <div className="flex flex-wrap gap-2">
          {words.map((word, index) => (
            <Button
              key={index}
              variant="secondary"
              disabled={index < expected}
              onClick={() => {
                if (index !== expected) {
                  setFeedback(`Look for “${words[expected]}” next.`);
                  return;
                }
                setExpected(index + 1);
                setFeedback(
                  index + 1 === words.length
                    ? 'You followed every word.'
                    : 'Now choose the next word.'
                );
              }}
            >
              {word}
            </Button>
          ))}
        </div>
        <p role="status">{feedback}</p>
        {expected === words.length && (
          <Button
            onClick={() => {
              setLine((line + 1) % LINES.length);
              setExpected(0);
              setFeedback('');
            }}
          >
            {line === 0 ? 'Try a new line' : 'Read again'}
          </Button>
        )}
      </Panel>
    </div>
  );
}
