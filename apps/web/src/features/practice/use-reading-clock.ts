'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface ReadingClock {
  running: boolean;
  /** Active time for display, refreshed a few times per second while running. */
  displayMs: number;
  start: () => void;
  pause: () => void;
  /** Stops the clock and returns the exact active time in milliseconds. */
  stop: () => number;
  reset: () => void;
}

/** Measures only the time the reader is actually reading: pauses are excluded. */
export function useReadingClock(): ReadingClock {
  const resumedAt = useRef<number | null>(null);
  const accumulated = useRef(0);
  const [running, setRunning] = useState(false);
  const [displayMs, setDisplayMs] = useState(0);

  const elapsed = useCallback(
    () => accumulated.current + (resumedAt.current === null ? 0 : performance.now() - resumedAt.current),
    [],
  );

  const start = useCallback(() => {
    if (resumedAt.current !== null) return;
    resumedAt.current = performance.now();
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    if (resumedAt.current === null) return;
    accumulated.current += performance.now() - resumedAt.current;
    resumedAt.current = null;
    setRunning(false);
    setDisplayMs(accumulated.current);
  }, []);

  const stop = useCallback(() => {
    pause();
    return accumulated.current;
  }, [pause]);

  const reset = useCallback(() => {
    resumedAt.current = null;
    accumulated.current = 0;
    setRunning(false);
    setDisplayMs(0);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setDisplayMs(elapsed()), 250);
    return () => clearInterval(timer);
  }, [running, elapsed]);

  return { running, displayMs, start, pause, stop, reset };
}
