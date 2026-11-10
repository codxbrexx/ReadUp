'use client';

import { type KeyboardEvent, type PointerEvent, useId, useState } from 'react';
import { AXIS_TEXT, ChartTooltip, Legend, niceScale, useElementWidth } from './chart-core';

export interface LineSeries {
  key: string;
  label: string;
  color: string;
  values: number[];
}

const MARGIN = { top: 12, right: 104, bottom: 28, left: 44 };
const LABEL_GAP = 16;

/** Multi-series line chart on a single y-axis with a snapping crosshair (pointer and keyboard). */
export function LineChart({
  label,
  series,
  pointTitle,
  axisLabel,
  formatValue,
  height = 240,
}: {
  label: string;
  series: LineSeries[];
  pointTitle: (index: number) => string;
  axisLabel: (index: number) => string;
  formatValue: (value: number) => string;
  height?: number;
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const descriptionId = useId();
  const count = series[0]?.values.length ?? 0;

  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotHeight = height - MARGIN.top - MARGIN.bottom;
  const scale = niceScale(Math.max(1, ...series.flatMap((s) => s.values)));
  const x = (i: number) => MARGIN.left + (count <= 1 ? plotWidth / 2 : (i * plotWidth) / (count - 1));
  const y = (v: number) => MARGIN.top + plotHeight - (v / scale.max) * plotHeight;

  // End labels: keep them on their lines, and fan them out with leader lines only if they collide.
  const ends = series
    .map((s) => {
      const value = s.values[count - 1] ?? 0;
      return { s, value, lineY: y(value), labelY: y(value) };
    })
    .sort((a, b) => a.lineY - b.lineY);
  for (let i = 1; i < ends.length; i++) {
    const previous = ends[i - 1]!;
    const current = ends[i]!;
    if (current.labelY - previous.labelY < LABEL_GAP) current.labelY = previous.labelY + LABEL_GAP;
  }

  const indexAt = (clientX: number, left: number) => {
    if (count <= 1) return 0;
    const step = plotWidth / (count - 1);
    return Math.min(count - 1, Math.max(0, Math.round((clientX - left - MARGIN.left) / step)));
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) =>
    setActive(indexAt(event.clientX, event.currentTarget.getBoundingClientRect().left));
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const delta = event.key === 'ArrowRight' ? 1 : -1;
      setActive((current) => Math.min(count - 1, Math.max(0, (current ?? count - 1) + (current === null ? 0 : delta))));
    } else if (event.key === 'Escape') {
      setActive(null);
    }
  };

  // The first series is the emphasised one, so it is drawn last to stay on top.
  const drawOrder = [...series].reverse();

  const describe = (i: number) =>
    `${pointTitle(i)}: ${series.map((s) => `${s.label} ${formatValue(s.values[i] ?? 0)}`).join(', ')}`;

  return (
    <div className="flex flex-col gap-4">
      <Legend items={series.map((s) => ({ label: s.label, color: s.color }))} />
      <div
        ref={ref}
        role="group"
        aria-label={`${label}. Use the left and right arrow keys to read each point.`}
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
          {active !== null ? describe(active) : ''}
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

              {[0, count - 1].filter((i, idx, all) => all.indexOf(i) === idx).map((i) => (
                <text key={i} x={x(i)} y={height - 8} textAnchor={i === 0 && count > 1 ? 'start' : 'end'} {...AXIS_TEXT}>
                  {axisLabel(i)}
                </text>
              ))}

              {active !== null && (
                <line x1={x(active)} x2={x(active)} y1={MARGIN.top} y2={MARGIN.top + plotHeight} stroke="var(--color-ink-subtle)" strokeWidth={1} shapeRendering="crispEdges" />
              )}

              {drawOrder.map((s) => (
                <path
                  key={s.key}
                  d={s.values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join(' ')}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}

              {ends.map(({ s, value, lineY, labelY }) => (
                <g key={s.key}>
                  {Math.abs(labelY - lineY) > 1 && (
                    <line x1={x(count - 1) + 6} y1={lineY} x2={x(count - 1) + 14} y2={labelY} stroke="var(--color-ink-subtle)" strokeWidth={1} />
                  )}
                  <text x={x(count - 1) + 16} y={labelY} dy="0.32em" fontSize={12} fill="var(--color-ink)" fontFamily="var(--font-sans)">
                    <tspan fontWeight={600}>{formatValue(value)}</tspan>
                    <tspan fill="var(--color-ink-muted)"> {s.label}</tspan>
                  </text>
                </g>
              ))}

              {drawOrder.map((s) => (
                <circle
                  key={`end-${s.key}`}
                  cx={x(count - 1)}
                  cy={y(s.values[count - 1] ?? 0)}
                  r={4}
                  fill={s.color}
                  stroke="var(--color-surface-low)"
                  strokeWidth={2}
                />
              ))}

              {active !== null &&
                drawOrder.map((s) => (
                  <circle key={s.key} cx={x(active)} cy={y(s.values[active] ?? 0)} r={4} fill={s.color} stroke="var(--color-surface-low)" strokeWidth={2} />
                ))}
            </svg>
            {active !== null && (
              <ChartTooltip
                title={pointTitle(active)}
                x={x(active)}
                containerWidth={width}
                rows={series.map((s) => ({ label: s.label, value: formatValue(s.values[active] ?? 0), color: s.color }))}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
