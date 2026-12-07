'use client';

/**
 * Speaks an English prompt via Web Speech API when available.
 * Returns null when queued successfully (invoking optional `onError` on async synthesis error)
 * or a friendly fallback reason if speech is unavailable synchronously.
 */
export function speakEnglish(
  text: string,
  rate = 0.92,
  onError?: (reason: string) => void,
): string | null {
  if (
    typeof window === 'undefined' ||
    !window.speechSynthesis ||
    typeof SpeechSynthesisUtterance === 'undefined'
  ) {
    return 'Audio playback is unavailable in this browser. Use the written meaning cue instead.';
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    if (onError) {
      utterance.onerror = (event) => {
        const errCode = (event as SpeechSynthesisErrorEvent | undefined)?.error;
        if (errCode === 'interrupted' || errCode === 'canceled') return;
        onError('Audio playback failed. Use the written meaning cue instead.');
      };
    }
    window.speechSynthesis.speak(utterance);
    return null;
  } catch {
    return 'Audio playback failed. Use the written meaning cue instead.';
  }
}
