import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderCircle } from 'lucide-react';
import Link, { type LinkProps } from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-sans font-semibold uppercase tracking-[0.12em] transition-colors disabled:pointer-events-none disabled:opacity-40 select-none whitespace-nowrap',
  {
    variants: {
      variant: {
        primary: 'bg-gradient-to-br from-primary to-primary-dim text-on-primary hover:from-primary-dim hover:to-primary-dim',
        secondary: 'ghost-border text-ink hover:bg-surface-high',
        ghost: 'text-ink-muted hover:text-ink hover:underline underline-offset-4',
        danger: 'text-error ghost-border hover:bg-error-container',
      },
      size: {
        sm: 'h-9 px-3 text-[0.7rem]',
        md: 'h-11 px-5 text-xs',
        lg: 'h-13 px-7 text-sm',
        icon: 'h-10 w-10 text-xs',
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
