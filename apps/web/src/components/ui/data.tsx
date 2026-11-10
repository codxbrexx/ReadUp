import type { LevelSlug } from '@readup/reading-engine';
import type { ReactNode } from 'react';
import { levelName } from '@/lib/format';
import { cn } from '@/lib/utils';

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn('bg-surface-low p-6 md:p-8', className)}>{children}</section>;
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
    <div className="flex flex-col gap-3 bg-surface-low p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="label">{label}</span>
        {icon && <span className="hidden text-ink-subtle sm:inline">{icon}</span>}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className={cn('font-serif text-4xl leading-none', accent ? 'text-primary' : 'text-ink')}>{value}</span>
        {unit && <span className="text-xs text-ink-muted">{unit}</span>}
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
      className={cn('h-1 w-full bg-surface-highest', className)}
    >
      <div className="h-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}

const LEVEL_TONE: Record<LevelSlug, string> = {
  starter: 'text-success',
  basic: 'text-info',
  intermediate: 'text-primary',
  advanced: 'text-error',
};

export function LevelBadge({ level, cefr }: { level: LevelSlug; cefr?: string }) {
  return (
    <span className={cn('label inline-flex items-center gap-1.5 bg-surface-high px-2 py-1', LEVEL_TONE[level])}>
      {levelName(level)}
      {cefr && <span className="text-ink-muted">· {cefr}</span>}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-6 items-center justify-center bg-surface-highest px-1.5 py-0.5 font-sans text-[0.7rem] text-ink">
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
    <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-3">
        {eyebrow && <span className="label text-primary">{eyebrow}</span>}
        <h1 className="font-serif text-4xl leading-tight text-ink md:text-5xl">{title}</h1>
        {description && <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  );
}
