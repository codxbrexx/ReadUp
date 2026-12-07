import { CircleAlert, LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { errorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { Button } from './button';

export function Spinner({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-3 text-ink-muted', className)}>
      <LoaderCircle className="size-5 animate-spin text-primary" aria-hidden />
      <span className="label">{label}</span>
    </span>
  );
}

export function PageSpinner({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner label={label} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-xl border border-outline/40 bg-surface-high/70', className)} />;
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-outline bg-surface-low px-6 py-14 text-center shadow-[0_1px_2px_rgba(20,25,35,0.03)]">
      {icon && (
        <div className="inline-flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          {icon}
        </div>
      )}
      <h3 className="font-serif text-2xl text-ink">{title}</h3>
      {children && <p className="max-w-md text-sm leading-relaxed text-ink-muted">{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-xl border border-error/30 bg-error-container px-6 py-12 text-center"
    >
      <div className="inline-flex size-11 items-center justify-center rounded-full bg-error/10 text-error">
        <CircleAlert className="size-6" aria-hidden />
      </div>
      <p className="max-w-md text-sm font-medium text-ink">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
