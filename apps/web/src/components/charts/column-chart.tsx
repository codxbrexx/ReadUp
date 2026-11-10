'use client';

import { type KeyboardEvent, type PointerEvent, useId, useState } from 'react';
import { AXIS_TEXT, ChartTooltip, niceScale, useElementWidth } from './chart-core';

export interface Column {
  key: string;
  value: number;
  /** Tooltip heading, e.g. the date or passage title. */
  title: string;
  /** Shown under the axis only when provided, so callers label selectively. */
  axisLabel?: string;
  /** Drawn in the emphasis colour (the emphasis form: one highlighted, the rest context). */
  emphasized?: boolean;
}

export interface ReferenceLine {
  value: number;
  label: string;
}

const MARGIN = { top: 12, right: 72, bottom: 28, left: 44 };
const MAX_BAR = 24;
const GAP = 2;

/** Single-series column chart with optional reference lines and per-column hover/focus readout. */
export function ColumnChart({
  label,
  seriesLabel,
  columns,
  color,
  emphasisColor,
  references = [],
  formatValue,
  maxValue,
  height = 200,
}: {
  label: string;
  seriesLabel: string;
  columns: Column[];
  color: string;
  emphasisColor?: string;
  references?: ReferenceLine[];
  formatValue: (value: number) => string;
  maxValue?: number;
  height?: number;
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const descriptionId = useId();
  const count = columns.length;

  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotHeight = height - MARGIN.top - MARGIN.bottom;
  const scale = maxValue
    ? niceScale(maxValue)
    : niceScale(Math.max(1, ...columns.map((c) => c.value), ...references.map((r) => r.value)));
  const band = count > 0 ? plotWidth / count : 0;
  const barWidth = Math.max(1, Math.min(MAX_BAR, band - GAP));
  const center = (i: number) => MARGIN.left + band * (i + 0.5);
  const y = (v: number) => MARGIN.top + plotHeight - (Math.min(v, scale.max) / scale.max) * plotHeight;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const left = event.currentTarget.getBoundingClientRect().left;
    const index = Math.floor((event.clientX - left - MARGIN.left) / band);
    setActive(index >= 0 && index < count ? index : null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      setActive((current) => Math.min(count - 1, Math.max(0, current === null ? count - 1 : current + delta)));
    } else if (event.key === 'Escape') {
      setActive(null);
    }
  };

  const activeColumn = active !== null ? columns[active] : undefined;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={`${label}. Use the left and right arrow keys to read each column.`}
      aria-describedby={descriptionId}
      tabIndex={0}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setActive(null)}
      onFocus={() => setActive((current) => current ?? count - 1)}
      onBlur={() => setActive(null)}
      onKeyDown={onKeyDown}
      className="relative touch-pan-y"
      style={{ height }}
    >
      <span id={descriptionId} className="sr-only" aria-live="polite">
        {activeColumn ? `${activeColumn.title}: ${formatValue(activeColumn.value)}` : ''}
      </span>
      {width > 0 && count > 0 && (
        <>
          <svg width={width} height={height} aria-hidden className="overflow-visible">
            {scale.ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={MARGIN.left}
                  x2={MARGIN.left + plotWidth}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke={tick === 0 ? 'var(--color-chart-axis)' : 'var(--color-chart-grid)'}
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                />
                <text x={MARGIN.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" {...AXIS_TEXT} className="tabular-nums">
                  {tick}
                </text>
              </g>
            ))}

            {active !== null && (
              <rect x={MARGIN.left + band * active} y={MARGIN.top} width={band} height={plotHeight} fill="var(--color-surface-high)" opacity={0.6} />
            )}

            {columns.map((column, i) =>
              column.value > 0 ? (
                <rect
                  key={column.key}
                  x={center(i) - barWidth / 2}
                  y={y(column.value)}
                  width={barWidth}
                  height={MARGIN.top + plotHeight - y(column.value)}
                  fill={column.emphasized && emphasisColor ? emphasisColor : color}
                  shapeRendering="crispEdges"
                />
              ) : null,
            )}

            {references.map((reference) => (
              <g key={reference.label}>
                <line
                  x1={MARGIN.left}
                  x2={MARGIN.left + plotWidth}
                  y1={y(reference.value)}
                  y2={y(reference.value)}
                  stroke="var(--color-ink-subtle)"
                  strokeWidth={1}
                  shapeRendering="crispEdges"
                />
                <text x={MARGIN.left + plotWidth + 8} y={y(reference.value)} dy="0.32em" fontSize={11} fill="var(--color-ink-muted)" fontFamily="var(--font-sans)">
                  {reference.label}
                </text>
              </g>
            ))}

            {columns.map((column, i) =>
              column.axisLabel ? (
                <text key={column.key} x={center(i)} y={height - 8} textAnchor="middle" {...AXIS_TEXT}>
                  {column.axisLabel}
                </text>
              ) : null,
            )}
          </svg>
          {activeColumn && active !== null && (
            <ChartTooltip
              title={activeColumn.title}
              x={center(active)}
              containerWidth={width}
              rows={[
                {
                  label: seriesLabel,
                  value: formatValue(activeColumn.value),
                  color: activeColumn.emphasized && emphasisColor ? emphasisColor : color,
                },
              ]}
            />
          )}
        </>
      )}
    </div>
  );
}
