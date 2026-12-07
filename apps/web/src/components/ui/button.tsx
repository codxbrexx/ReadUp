import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import Link, { type LinkProps } from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg font-sans font-medium tracking-[-0.01em] transition-all disabled:pointer-events-none disabled:opacity-45 select-none whitespace-nowrap',
  {
    variants: {
      variant: {
        primary:
          'bg-[#111827] text-white shadow-[0_1px_2px_rgba(9,9,11,0.12)] hover:bg-[#1f2937] active:translate-y-px',
        secondary:
          'border border-outline bg-surface-low text-ink shadow-[0_1px_2px_rgba(9,9,11,0.04)] hover:border-ink-subtle/60 hover:bg-surface-mid active:translate-y-px',
        ghost:
          'text-ink-muted hover:bg-surface-mid hover:text-ink',
        danger:
          'border border-error/30 bg-surface-low text-error hover:bg-error-container',
      },
      size: {
        sm: 'h-8.5 px-3.5 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-11 px-5.5 text-sm',
        icon: 'h-9 w-9 text-xs',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Variants {
  loading?: boolean;
}

export function Button({ className, variant, size, loading, disabled, children, type, ...props }: ButtonProps) {
  return (
    <button
      type={type ?? 'button'}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

type ButtonLinkProps = LinkProps & AnchorHTMLAttributes<HTMLAnchorElement> & Variants;

export function ButtonLink({ className, variant, size, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
