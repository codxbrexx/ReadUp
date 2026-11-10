'use client';

import type { DisplayToken, SegmentedText } from '@readup/reading-engine';
import type { GlossaryEntry } from '@readup/types';
import { Fragment, memo, useEffect, useRef } from 'react';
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
    <div className={cn('mx-auto flex max-w-[68ch] flex-col gap-[1.2em] font-serif leading-[1.7]', fontClass)}>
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
export function FlashText({ tokens, start, end }: { tokens: DisplayToken[]; start: number; end: number }) {
  const chunk = tokens
    .slice(start, end + 1)
    .map((token) => token.text)
    .join(' ');
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p
        aria-live="off"
        className="relative max-w-full px-4 text-center font-serif text-4xl leading-tight text-ink md:text-6xl"
      >
        <span aria-hidden className="absolute -top-6 left-1/2 h-3 w-px -translate-x-1/2 bg-primary" />
        {chunk}
        <span aria-hidden className="absolute -bottom-6 left-1/2 h-3 w-px -translate-x-1/2 bg-primary" />
      </p>
    </div>
  );
}
