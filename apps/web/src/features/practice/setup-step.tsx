'use client';

import { MAX_TARGET_WPM, MIN_TARGET_WPM } from '@readup/reading-engine';
import type { PassageDetail, PracticeMode } from '@readup/types';
import { ChevronsDown, Gauge, Play, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Kbd, LevelBadge } from '@/components/ui/data';
import { SegmentedControl } from '@/components/ui/segmented';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  FONT_FAMILY_CLASSES,
  type FontFamily,
  type FontSize,
  type LineSpacing,
} from './reader-preferences';

const MODES: Array<{ value: PracticeMode; title: string; body: string; icon: typeof Gauge }> = [
  {
    value: 'MEASURE',
    title: 'Measure',
    body: 'Read at your natural pace and press Finished. This is your true reading speed. Underlined words have definitions.',
    icon: Gauge,
  },
  {
    value: 'PACER',
    title: 'Pacer',
    body: 'A highlight moves through the text at your target speed. Trains your eyes to keep moving forward.',
    icon: Play,
  },
  {
    value: 'FLASH',
    title: 'Flash',
    body: 'Words appear one chunk at a time in the same spot. Trains fast word recognition.',
    icon: Zap,
  },
  {
    value: 'SCROLL',
    title: 'Auto-Scroll',
    body: 'Text smoothly glides upward at your target reading speed. Keeps your eyes in a steady, relaxed focal zone.',
    icon: ChevronsDown,
  },
];

export function WpmControl({ value, onChange, compact = false }: { value: number; onChange: (wpm: number) => void; compact?: boolean }) {
  return (
    <label className={cn('flex items-center gap-3', compact ? 'w-full sm:w-64' : 'w-full max-w-md')}>
      <span className={cn('label shrink-0', compact && 'sr-only')}>Target pace</span>
      <input
        type="range"
        min={MIN_TARGET_WPM}
        max={MAX_TARGET_WPM}
        step={10}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-valuetext={`${value} words per minute`}
        className="w-full"
      />
      <span className="w-20 shrink-0 text-right font-serif text-xl text-primary">
        {value}
        <span className="ml-1 font-sans text-[0.65rem] text-ink-subtle">WPM</span>
      </span>
    </label>
  );
}

export function SetupStep({
  passage,
  mode,
  onModeChange,
  targetWpm,
  onTargetWpmChange,
  chunkSize,
  onChunkSizeChange,
  fontSize,
  onFontSizeChange,
  fontFamily,
  onFontFamilyChange,
  lineSpacing,
  onLineSpacingChange,
  starting,
  onStart,
}: {
  passage: PassageDetail;
  mode: PracticeMode;
  onModeChange: (mode: PracticeMode) => void;
  targetWpm: number;
  onTargetWpmChange: (wpm: number) => void;
  chunkSize: number;
  onChunkSizeChange: (size: number) => void;
  fontSize: FontSize;
  onFontSizeChange: (size: FontSize) => void;
  fontFamily: FontFamily;
  onFontFamilyChange: (family: FontFamily) => void;
  lineSpacing: LineSpacing;
  onLineSpacingChange: (spacing: LineSpacing) => void;
  starting: boolean;
  onStart: () => void;
}) {
  const glossaryCount = Object.keys(passage.glossary).length;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-10">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <LevelBadge level={passage.levelSlug} cefr={passage.cefr} />
          <span className="label text-ink-subtle">{passage.topic}</span>
        </div>
        <h1 className="font-serif text-4xl leading-tight text-ink md:text-6xl">{passage.title}</h1>
        <p className="max-w-2xl text-base leading-relaxed text-ink-muted">{passage.summary}</p>
        <p className="text-xs text-ink-subtle">
          {formatNumber(passage.wordCount)} words · ≈ {passage.estimatedMinutes} min · {passage.questionCount} questions ·{' '}
          {glossaryCount} glossary words
        </p>
      </header>

      <section aria-labelledby="mode-title" className="flex flex-col gap-4">
        <h2 id="mode-title" className="label">
          Choose a mode
        </h2>
        <div role="radiogroup" aria-labelledby="mode-title" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MODES.map(({ value, title, body, icon: Icon }) => {
            const checked = value === mode;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => onModeChange(value)}
                className={cn(
                  'flex flex-col gap-3 rounded-xl border p-5 text-left transition-all',
                  checked
                    ? 'border-primary bg-primary/[0.04] ring-1 ring-primary/30 shadow-xs'
                    : 'border-outline/85 bg-surface-low hover:border-ink-subtle/60 hover:bg-surface-mid/60',
                )}
              >
                <Icon className={cn('size-5', checked ? 'text-primary' : 'text-ink-subtle')} aria-hidden />
                <span className={cn('font-serif text-2xl', checked ? 'text-ink' : 'text-ink-muted')}>{title}</span>
                <span className="text-sm leading-relaxed text-ink-muted">{body}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-6 rounded-xl border border-outline/85 bg-surface-low p-6 shadow-[0_1px_3px_rgba(20,25,35,0.04)]">
        {mode !== 'MEASURE' && (
          <>
            <WpmControl value={targetWpm} onChange={onTargetWpmChange} />
            {mode !== 'SCROLL' && (
              <div className="flex flex-wrap items-center gap-4">
                <span className="label">Words per step</span>
                <SegmentedControl
                  label="Words per step"
                  size="sm"
                  options={[1, 2, 3].map((n) => ({ value: n, label: String(n) }))}
                  value={chunkSize}
                  onChange={onChunkSizeChange}
                />
              </div>
            )}
          </>
        )}
        <div className="flex flex-wrap items-center gap-4">
          <span className="label">Text size</span>
          <SegmentedControl
            label="Text size"
            size="sm"
            options={[
              { value: 'sm' as const, label: 'S' },
              { value: 'md' as const, label: 'M' },
              { value: 'lg' as const, label: 'L' },
              { value: 'xl' as const, label: 'XL' },
            ]}
            value={fontSize}
            onChange={onFontSizeChange}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="label">Reading font</span>
          <SegmentedControl
            label="Reading font"
            size="sm"
            options={[
              { value: 'literata' as const, label: 'Literata' },
              { value: 'editorial' as const, label: 'Source Serif' },
              { value: 'hyperlegible' as const, label: 'Hyperlegible' },
              { value: 'mono' as const, label: 'Mono' },
            ]}
            value={fontFamily}
            onChange={onFontFamilyChange}
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="label">Line spacing</span>
          <SegmentedControl
            label="Line spacing"
            size="sm"
            options={[
              { value: 'compact' as const, label: 'Compact' },
              { value: 'comfortable' as const, label: 'Comfortable' },
              { value: 'relaxed' as const, label: 'Relaxed' },
            ]}
            value={lineSpacing}
            onChange={onLineSpacingChange}
          />
        </div>
        <p className={cn('rounded-lg border border-outline/70 bg-surface-mid px-4 py-3 text-base text-ink-muted', FONT_FAMILY_CLASSES[fontFamily])}>
          Preview: Clear typography reduces eye strain and helps you sustain focus across longer passages.
        </p>
        <p className="text-xs text-ink-subtle">
          While reading: <Kbd>Space</Kbd> pause or resume
          {mode !== 'MEASURE' && (
            <>
              {' '}
              · <Kbd>↑</Kbd>
              <Kbd>↓</Kbd> change pace
            </>
          )}{' '}
          · <Kbd>Esc</Kbd> pause.
          {mode === 'MEASURE' && ' Your speed is shown at the end, so you can read without pressure.'}
        </p>
      </section>

      <div>
        <Button size="lg" onClick={onStart} loading={starting}>
          <Play className="size-4" aria-hidden />
          Start reading
        </Button>
      </div>
    </div>
  );
}
