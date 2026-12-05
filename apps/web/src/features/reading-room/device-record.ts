import { useSyncExternalStore } from 'react';

const memory = new Set<string>();
const CHANGED = 'readup-reading-record';
const emptyRecord = () => -1;

function subscribe(update: () => void) {
  window.addEventListener(CHANGED, update);
  window.addEventListener('storage', update);
  return () => {
    window.removeEventListener(CHANGED, update);
    window.removeEventListener('storage', update);
  };
}

function reached(key: string) {
  if (memory.has(key)) return true;
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

/** Each attained score has its own key so concurrent tabs cannot overwrite a higher best. */
export function useDeviceBest(id: string, limit: number) {
  const prefix = `readup:reading:v1:${id}:`;
  function highestScore() {
    for (let score = limit; score >= 0; score--) {
      if (reached(prefix + score)) return score;
    }
    return -1;
  }
  const best = useSyncExternalStore(subscribe, highestScore, emptyRecord);
  function record(score: number) {
    if (!Number.isInteger(score) || score < 0 || score > limit || score <= highestScore()) return;
    const key = prefix + score;
    try {
      window.localStorage.setItem(key, '1');
    } catch {
      memory.add(key);
    }
    window.dispatchEvent(new Event(CHANGED));
  }
  return { best, record };
}
