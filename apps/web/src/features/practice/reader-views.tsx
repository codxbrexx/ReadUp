'use client';

import type { DisplayToken, SegmentedText } from '@readup/reading-engine';
import type { GlossaryEntry } from '@readup/types';
import { Fragment, memo, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/** Splits '"harvests,' into '"', 'harvests' and ',' so only the word itself is interactive. */
function splitPunctuation(text: string): [string, string, string] {
  const match = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(text);
  return match ? [match[1] ?? '', match[2] ?? '', match[3] ?? ''] : ['', text, ''];
}

function Paragraphs({
  segmented,
  fontClass,
  renderToken,
}: {
  segmented: SegmentedText;
  fontClass: string;
  renderToken: (token: DisplayToken) => React.ReactNode;
}) {
  return (
    <div className={cn('mx-auto flex max-w-[68ch] flex-col gap-[1.2em]', fontClass)}>
      {segmented.paragraphs.map((tokens, p) => (
        <p key={p}>
          {tokens.map((token, i) => (
            <Fragment key={token.index}>
              {i > 0 && ' '}
              {renderToken(token)}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}

/** Measure mode: the full text at the reader's own pace, with glossary words as buttons. */
export const MeasureText = memo(function MeasureText({
  segmented,
  glossary,
  fontClass,
  selectedWord,
  onSelectWord,
}: {
  segmented: SegmentedText;
  glossary: Record<string, GlossaryEntry>;
  fontClass: string;
  selectedWord: string | null;
  onSelectWord: (entry: GlossaryEntry) => void;
}) {
  return (
    <Paragraphs
      segmented={segmented}
      fontClass={fontClass}
      renderToken={(token) => {
        const entry = glossary[token.normalized];
        if (!entry) return token.text;
        const [before, word, after] = splitPunctuation(token.text);
        return (
          <>
            {before}
            <button
              type="button"
              onClick={() => onSelectWord(entry)}
              aria-haspopup="dialog"
              aria-pressed={selectedWord === entry.word}
              className={cn(
                'cursor-help text-ink underline decoration-primary/60 decoration-dotted decoration-2 underline-offset-[0.3em] transition-colors hover:text-primary',
                selectedWord === entry.word && 'bg-primary/15 text-primary',
              )}
            >
              {word}
              <span className="sr-only"> (show definition)</span>
            </button>
            {after}
          </>
        );
      }}
    />
  );
});

type TokenState = 'past' | 'current' | 'upcoming';

const PacedToken = memo(function PacedToken({ token, state }: { token: DisplayToken; state: TokenState }) {
  return (
    <span
      data-index={token.index}
      className={cn(
        'transition-colors duration-75',
        state === 'upcoming' && 'text-ink-muted',
        state === 'past' && 'text-ink-subtle',
        state === 'current' && 'bg-primary/15 text-ink shadow-[inset_0_-2px_0_var(--color-primary)]',
      )}
    >
      {token.text}
    </span>
  );
});

/** Pacer mode: a highlighted chunk moves through the text at the target speed. */
export function PacerText({
  segmented,
  start,
  end,
  fontClass,
  reducedMotion,
}: {
  segmented: SegmentedText;
  start: number;
  end: number;
  fontClass: string;
  reducedMotion: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);

  // Keep the highlight in the middle band of the viewport without scrolling on every word.
  useEffect(() => {
    const element = container.current?.querySelector<HTMLElement>(`[data-index="${start}"]`);
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const viewport = window.innerHeight;
    if (rect.top < viewport * 0.3 || rect.bottom > viewport * 0.65) {
      element.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [start, reducedMotion]);

  return (
    <div ref={container}>
      <Paragraphs
        segmented={segmented}
        fontClass={fontClass}
        renderToken={(token) => (
          <PacedToken
            token={token}
            state={token.index < start ? 'past' : token.index <= end ? 'current' : 'upcoming'}
          />
        )}
      />
    </div>
  );
}

/** Flash mode: one chunk at a time at a fixed focal point. */
export function FlashText({
  tokens,
  start,
  end,
  fontClass = 'font-serif',
}: {
  tokens: DisplayToken[];
  start: number;
  end: number;
  fontClass?: string;
}) {
  const chunk = tokens
    .slice(start, end + 1)
    .map((token) => token.text)
    .join(' ');
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p
        aria-live="off"
        className={cn('relative max-w-full px-4 text-center text-4xl leading-tight text-ink md:text-6xl', fontClass)}
      >
        <span aria-hidden className="absolute -top-6 left-1/2 h-3 w-px -translate-x-1/2 bg-primary" />
        {chunk}
        <span aria-hidden className="absolute -bottom-6 left-1/2 h-3 w-px -translate-x-1/2 bg-primary" />
      </p>
    </div>
  );
}

/** Auto-scroll mode: text smoothly glides upward at the reader's exact target WPM. */
export function ScrollText({
  segmented,
  glossary,
  fontClass,
  wpm,
  running,
  onFinish,
  onProgress,
  selectedWord,
  onSelectWord,
}: {
  segmented: SegmentedText;
  glossary: Record<string, GlossaryEntry>;
  fontClass: string;
  wpm: number;
  running: boolean;
  onFinish: () => void;
  onProgress?: (percent: number) => void;
  selectedWord: string | null;
  onSelectWord: (entry: GlossaryEntry) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollTopRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const finishTriggeredRef = useRef(false);
  const [scrollRatio, setScrollRatio] = useState(0);

  // Sync scroll position if user manually scrolls or touches the container
  const onScroll = () => {
    if (!containerRef.current) return;
    const current = containerRef.current.scrollTop;
    if (Math.abs(current - scrollTopRef.current) > 3) {
      scrollTopRef.current = current;
    }
    const maxScroll = containerRef.current.scrollHeight - containerRef.current.clientHeight;
    if (maxScroll > 0) {
      const ratio = Math.min(1, Math.max(0, current / maxScroll));
      setScrollRatio(ratio);
      onProgress?.(Math.round(ratio * 100));
    }
  };

  useEffect(() => {
    if (!running) {
      lastTimeRef.current = null;
      return;
    }

    let animationFrameId: number;
    const totalWords = segmented.tokens.length || 1;
    // Total reading duration in ms at target WPM
    const totalDurationMs = (totalWords / Math.max(60, wpm)) * 60 * 1000;

    const tick = (now: number) => {
      const container = containerRef.current;
      if (!container) return;

      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const delta = Math.min(100, now - lastTimeRef.current);
      lastTimeRef.current = now;

      const maxScroll = container.scrollHeight - container.clientHeight;
      if (maxScroll > 0) {
        // Linear velocity in pixels per ms:
        const velocity = maxScroll / totalDurationMs;
        scrollTopRef.current += velocity * delta;
        container.scrollTop = scrollTopRef.current;

        const ratio = Math.min(1, Math.max(0, scrollTopRef.current / maxScroll));
        setScrollRatio(ratio);
        onProgress?.(Math.round(ratio * 100));

        if (scrollTopRef.current >= maxScroll - 2) {
          if (!finishTriggeredRef.current) {
            finishTriggeredRef.current = true;
            onFinish();
          }
          return;
        }
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [running, wpm, segmented.tokens.length, onFinish, onProgress]);

  const totalWords = segmented.tokens.length || 1;
  const totalSeconds = Math.max(1, Math.round((totalWords / Math.max(60, wpm)) * 60));
  const remainingSeconds = Math.max(0, Math.round(totalSeconds * (1 - scrollRatio)));
  const remMin = Math.floor(remainingSeconds / 60);
  const remSec = remainingSeconds % 60;
  const remainingLabel = remMin > 0 ? `${remMin}m ${String(remSec).padStart(2, '0')}s left` : `${remSec}s left`;

  return (
    <div className="relative mx-auto max-w-[72ch]">
      {/* Visual focal guide indicator */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[30%] z-10 -mx-4 flex items-center justify-between border-y border-primary/20 bg-primary/[0.04] px-4 py-1.5 backdrop-blur-[2px]"
      >
        <span className="label text-[0.65rem] text-primary/80">Reading Focal Zone</span>
        <span className="flex items-center gap-3 font-mono text-xs text-ink-subtle">
          <span>{remainingLabel}</span>
          <span>·</span>
          <span>{wpm} WPM</span>
        </span>
      </div>

      <div
        ref={containerRef}
        onScroll={onScroll}
        className="max-h-[calc(100dvh-13rem)] overflow-y-auto px-4 pt-[20vh] pb-[40vh] [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_85%,transparent)]"
      >
        <Paragraphs
          segmented={segmented}
          fontClass={fontClass}
          renderToken={(token) => {
            const entry = glossary[token.normalized];
            if (!entry) return token.text;
            const [before, word, after] = splitPunctuation(token.text);
            return (
              <>
                {before}
                <button
                  type="button"
                  onClick={() => onSelectWord(entry)}
                  aria-haspopup="dialog"
                  aria-pressed={selectedWord === entry.word}
                  className={cn(
                    'cursor-help text-ink underline decoration-primary/60 decoration-dotted decoration-2 underline-offset-[0.3em] transition-colors hover:text-primary',
                    selectedWord === entry.word && 'bg-primary/15 text-primary',
                  )}
                >
                  {word}
                  <span className="sr-only"> (show definition)</span>
                </button>
                {after}
              </>
            );
          }}
        />
      </div>
    </div>
  );
}
