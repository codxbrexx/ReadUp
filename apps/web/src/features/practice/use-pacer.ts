'use client';

import { chunkDurationMs } from '@readup/reading-engine';
import { useEffect, useEffectEvent, useState } from 'react';

export interface PacerState {
  /** Index of the first token in the highlighted chunk. */
  start: number;
  /** Index of the last token in the highlighted chunk. */
  end: number;
  /** 0 to 100, how much of the passage has been paced. */
  percent: number;
  restart: () => void;
}

/**
 * Advances a highlighted chunk through `tokenCount` tokens at `wpm`. The chunk start is
 * the state, so changing the chunk size or speed mid-read continues from the same place.
 */
export function usePacer({
  tokenCount,
  chunkSize,
  wpm,
  running,
  onFinish,
}: {
  tokenCount: number;
  chunkSize: number;
  wpm: number;
  running: boolean;
  onFinish: () => void;
}): PacerState {
  const [start, setStart] = useState(0);
  const finish = useEffectEvent(onFinish);

  const size = Math.min(3, Math.max(1, Math.round(chunkSize)));
  const end = Math.min(tokenCount, start + size) - 1;

  useEffect(() => {
    if (!running || tokenCount === 0) return;
    const timer = setTimeout(
      () => {
        if (end >= tokenCount - 1) finish();
        else setStart(end + 1);
      },
      chunkDurationMs(end - start + 1, wpm),
    );
    return () => clearTimeout(timer);
  }, [running, start, end, wpm, tokenCount]);

  return {
    start,
    end,
    percent: tokenCount === 0 ? 0 : Math.round((start / tokenCount) * 100),
    restart: () => setStart(0),
  };
}
