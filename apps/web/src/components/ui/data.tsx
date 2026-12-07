import type { LevelSlug } from '@readup/reading-engine';
import type { ReactNode } from 'react';
import { levelName } from '@/lib/format';
import { cn } from '@/lib/utils';

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn(
        'rounded-xl border border-outline bg-surface-low p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] md:p-7',
        className,
      )}
    >
      {children}
    </section>
  );
}

export function StatTile({
  label,
  value,
  unit,
  hint,
  icon,
  accent = false,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-xl border p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors',
        accent ? 'border-indigo-200 bg-indigo-50/40' : 'border-outline bg-surface-low',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="label">{label}</span>
        {icon && <span className={cn('hidden sm:inline', accent ? 'text-primary' : 'text-ink-subtle')}>{icon}</span>}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span
          className={cn(
            'font-sans text-3xl font-bold leading-none tracking-tight tabular-nums',
            accent ? 'text-primary' : 'text-ink',
          )}
        >
          {value}
        </span>
        {unit && <span className="text-xs font-medium text-ink-muted">{unit}</span>}
      </div>
      {hint && <span className="text-xs text-ink-subtle">{hint}</span>}
    </div>
  );
}

export function ProgressBar({
  value,
  max = 100,
  label,
  className,
}: {
  value: number;
  max?: number;
  label: string;
  className?: string;
}) {
  const percent = max <= 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(Math.min(value, max))}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-surface-mid', className)}
    >
      <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}

const LEVEL_TONE: Record<LevelSlug, string> = {
  starter: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  basic: 'border-sky-200 bg-sky-50 text-sky-700',
  intermediate: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  advanced: 'border-rose-200 bg-rose-50 text-rose-700',
};

export function LevelBadge({ level, cefr }: { level: LevelSlug; cefr?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[0.68rem] font-semibold tracking-wide uppercase',
        LEVEL_TONE[level],
      )}
    >
      {levelName(level)}
      {cefr && <span className="opacity-75">· {cefr}</span>}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-6 items-center justify-center rounded-md border border-outline bg-surface-lowest px-1.5 py-0.5 font-sans text-[0.7rem] font-semibold text-ink shadow-2xs">
      {children}
    </kbd>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-col gap-4 border-b border-outline pb-6 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-1.5">
        {eyebrow && <span className="label text-primary">{eyebrow}</span>}
        <h1 className="font-sans text-3xl font-bold leading-tight tracking-tight text-ink md:text-4xl">{title}</h1>
        {description && <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </header>
  );
}
