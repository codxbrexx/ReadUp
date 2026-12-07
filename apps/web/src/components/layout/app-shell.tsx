'use client';

import { Menu, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { useProfile } from '@/features/auth/use-profile';
import { cn } from '@/lib/utils';
import { Logo } from './logo';

const PRIMARY_NAV = [
  { href: '/dashboard', label: 'Today' },
  { href: '/path', label: 'Path' },
  { href: '/library', label: 'Library' },
  { href: '/explore', label: 'Levels' },
  { href: '/progress', label: 'Progress' },
  { href: '/vocabulary', label: 'Vocabulary' },
];

const STUDIO_NAV = [
  { href: '/learn', label: 'Lessons' },
  { href: '/read', label: 'Reading room' },
  { href: '/books', label: 'Books' },
  { href: '/fluency', label: 'Fluency' },
  { href: '/comprehension', label: 'Lab' },
  { href: '/spelling', label: 'Spelling' },
  { href: '/games', label: 'Games' },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: profile } = useProfile();
  // Remembering the path the menu was opened on closes it automatically after navigation.
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null);
  const menuOpen = menuOpenedOn === pathname;

  const studioItems = profile?.role === 'ADMIN' ? [...STUDIO_NAV, { href: '/admin', label: 'Admin' }] : STUDIO_NAV;
  const allItems = [...PRIMARY_NAV, ...studioItems];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex min-h-dvh flex-col bg-surface-lowest text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#111827] focus:px-4 focus:py-2 focus:text-white focus:shadow-md"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-outline bg-white/95 backdrop-blur-md">
        <nav aria-label="Main" className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4 md:px-8">
          <div className="flex items-center gap-7">
            <Logo />
            <div className="hidden items-center gap-1 lg:flex">
              {PRIMARY_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch
                    onMouseEnter={() => router.prefetch(item.href)}
                    onFocus={() => router.prefetch(item.href)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-surface-mid font-semibold text-ink'
                        : 'text-ink-muted hover:bg-surface-mid/70 hover:text-ink',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <ButtonLink
            href="/profile"
            variant="secondary"
            size="sm"
            className="hidden lg:inline-flex"
            aria-label="Profile and settings"
          >
            <User className="size-3.5 text-ink-muted" aria-hidden />
            {profile?.name?.split(' ')[0] ?? 'Profile'}
          </ButtonLink>

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpenedOn(menuOpen ? null : pathname)}
          >
            {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </Button>
        </nav>

        {/* Secondary workshop bar keeps all specialized studios 1 click away cleanly. */}
        <div className="hidden border-t border-outline/80 bg-surface-lowest lg:block">
          <nav
            aria-label="Practice studios"
            className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto px-4 py-1.5 md:px-8"
          >
            <span className="label mr-2 text-[0.65rem] text-ink-subtle">Studios</span>
            {studioItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  onMouseEnter={() => router.prefetch(item.href)}
                  onFocus={() => router.prefetch(item.href)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                    active
                      ? 'border border-outline bg-white font-semibold text-ink shadow-2xs'
                      : 'text-ink-muted hover:bg-surface-mid hover:text-ink',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="border-t border-outline bg-white px-4 pb-6 pt-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {allItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active ? 'bg-surface-mid font-semibold text-ink' : 'text-ink-muted hover:bg-surface-mid/60 hover:text-ink',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/profile"
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive('/profile')
                    ? 'bg-surface-mid font-semibold text-ink'
                    : 'text-ink-muted hover:bg-surface-mid/60 hover:text-ink',
                )}
              >
                Profile
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-8 md:py-10">
        {children}
      </main>

      <footer className="border-t border-outline bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-7 text-xs text-ink-subtle md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <Logo href="/" size="sm" />
            <span>·</span>
            <span>Read faster, understand more.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/library" className="hover:text-ink hover:underline">
              Library
            </Link>
            <Link href="/explore" className="hover:text-ink hover:underline">
              Levels
            </Link>
            <Link href="/path" className="hover:text-ink hover:underline">
              Path
            </Link>
            <Link href="/progress" className="hover:text-ink hover:underline">
              Progress
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
