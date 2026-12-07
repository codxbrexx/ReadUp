import Link from 'next/link';
import { cn } from '@/lib/utils';

/** Vector mark matching ReadUp's squircle open-book-with-upward-arrow emblem. */
export function ReadUpMark({
  className = 'size-7',
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', inverted ? 'text-white' : 'text-[#21242d]', className)}
    >
      {inverted ? (
        <rect x="4" y="4" width="56" height="56" rx="12" fill="#1e202b" />
      ) : (
        <rect x="5" y="5" width="54" height="54" rx="10.2" stroke="currentColor" strokeWidth="2.6" />
      )}
      <g
        stroke="currentColor"
        strokeWidth={inverted ? 2.6 : 2.6}
        strokeLinecap="butt"
        strokeLinejoin="miter"
        transform={inverted ? 'translate(-2.5 -2.5) scale(1.08)' : undefined}
      >
        <path d="M32 22.8V43.6" />
        <path d="M32 23.2C29.8 21.1 26.5 20.3 20.25 20.3V39.3C26.5 39.3 29.8 40.3 32 42.4C34.2 40.3 37.5 39.3 43.6 39.3V21.5" />
        <path d="M32 23.2C34.2 21.1 37.2 20.3 40.6 20.3" />
        <path d="M37.7 29.2L43.6 20.6L49.5 29.2" />
      </g>
    </svg>
  );
}

export function Logo({
  href = '/',
  size = 'md',
  showWordmark = true,
  inverted = false,
  className,
}: {
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  inverted?: boolean;
  className?: string;
}) {
  const markSize = size === 'sm' ? 'size-6' : size === 'lg' ? 'size-9' : 'size-7';
  const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <Link
      href={href}
      aria-label={showWordmark ? undefined : 'ReadUp'}
      className={cn(
        'group inline-flex items-center gap-2 font-sans font-semibold tracking-tight text-[#21242d] transition-opacity hover:opacity-80',
        textSize,
        className,
      )}
    >
      <ReadUpMark
        inverted={inverted}
        className={cn(markSize, 'transition-transform duration-150 group-hover:scale-[1.03]')}
      />
      {showWordmark && <span className="tracking-[-0.025em]">ReadUp</span>}
    </Link>
  );
}
