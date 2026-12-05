'use client';

import { useEffect, useState } from 'react';

const MAX_TIMEOUT_MS = 86_400_000; // 24h cap for safe browser setTimeout delays

/**
 * Returns the current timestamp (ms) and automatically refreshes it when the
 * earliest future due boundary arrives or when the tab returns to visibility.
 */
export function useDueClock(timestamps: string[]): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        setNow(Date.now());
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let nextDelay = Infinity;
    for (const iso of timestamps) {
      const target = Date.parse(iso);
      if (!Number.isNaN(target) && target > now) {
        nextDelay = Math.min(nextDelay, target - now);
      }
    }

    const timer =
      nextDelay !== Infinity
        ? setTimeout(() => setNow(Date.now()), Math.min(nextDelay + 50, MAX_TIMEOUT_MS))
        : undefined;

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (timer) clearTimeout(timer);
    };
  }, [now, timestamps]);

  return now;
}

