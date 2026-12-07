'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

/** Width of an element, tracked with ResizeObserver so charts draw at real pixel sizes. */
export function useElementWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.round(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** Round, human tick values ("0, 100, 200, 300") covering 0 to max. */
export function niceScale(max: number, targetTicks = 4): { max: number; ticks: number[] } {
  if (!Number.isFinite(max) || max <= 0) return { max: 1, ticks: [0, 1] };
  const rough = max / targetTicks;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? 10 * magnitude;
  const niceMax = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(niceMax / step) + 1 }, (_, i) => Math.round(i * step * 100) / 100);
  return { max: niceMax, ticks };
}

export const AXIS_TEXT = { fontSize: 11, fill: 'var(--color-ink-muted)', fontFamily: 'var(--font-sans)' } as const;

export interface TooltipRow {
  label: string;
  value: string;
  color: string;
}

/** HTML tooltip: value first and strong, series name secondary, keyed by a short line. */
export function ChartTooltip({ title, rows, x, containerWidth }: { title: string; rows: TooltipRow[]; x: number; containerWidth: number }) {
  const width = 240;
  const left = Math.min(Math.max(0, x - width / 2), Math.max(0, containerWidth - width));
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute top-0 z-10 flex flex-col gap-2 rounded-lg border border-outline bg-surface-low/95 p-3 shadow-lg backdrop-blur-md"
      style={{ left, width }}
    >
      <span className="truncate text-xs text-ink-muted">{title}</span>
      {rows.map((row) => (
        <span key={row.label} className="flex items-center gap-2 whitespace-nowrap">
          <span aria-hidden className="h-0.5 w-3 shrink-0" style={{ background: row.color }} />
          <span className="font-sans text-sm font-semibold tabular-nums text-ink">{row.value}</span>
          <span className="text-xs text-ink-muted">{row.label}</span>
        </span>
      ))}
    </div>
  );
}

export function Legend({ items }: { items: Array<{ label: string; color: string; shape?: 'line' | 'rect' }> }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Legend">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2 text-xs text-ink-muted">
          <span
            aria-hidden
            className={item.shape === 'rect' ? 'size-2.5' : 'h-0.5 w-4'}
            style={{ background: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

/** Every chart ships a table twin: hidden behind a toggle visually, always available to screen readers. */
export function DataTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: ReactNode[][] }) {
  return (
    <details className="group mt-4">
      <summary className="label w-fit text-[0.65rem] hover:text-ink">Show data table</summary>
      <div className="mt-3 max-h-72 overflow-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className="label sticky top-0 bg-surface-low py-2 pr-4 text-[0.65rem]">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="odd:bg-surface-mid">
                {row.map((cell, j) => (
                  <td key={j} className="py-2 pr-4 tabular-nums text-ink">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
