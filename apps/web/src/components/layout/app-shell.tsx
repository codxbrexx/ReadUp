'use client';

import { Menu, User, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { useProfile } from '@/features/auth/use-profile';
import { cn } from '@/lib/utils';
import { Logo } from './logo';

const NAV = [
  { href: '/dashboard', label: 'Today' },
  { href: '/path', label: 'Path' },
  { href: '/library', label: 'Library' },
  { href: '/books', label: 'Books' },
  { href: '/explore', label: 'Levels' },
  { href: '/read', label: 'Read' },
  { href: '/learn', label: 'Lessons' },
  { href: '/fluency', label: 'Fluency' },
  { href: '/comprehension', label: 'Lab' },
  { href: '/spelling', label: 'Spelling' },
  { href: '/games', label: 'Games' },
  { href: '/progress', label: 'Progress' },
  { href: '/vocabulary', label: 'Vocabulary' },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { data: profile } = useProfile();
  // Remembering the path the menu was opened on closes it automatically after navigation.
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null);
  const menuOpen = menuOpenedOn === pathname;

  const items = profile?.role === 'ADMIN' ? [...NAV, { href: '/admin', label: 'Admin' }] : NAV;
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const links = items.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={isActive(item.href) ? 'page' : undefined}
      className={cn('label px-1 py-2 transition-colors hover:text-ink', isActive(item.href) && 'text-primary hover:text-primary')}
    >
      {item.label}
    </Link>
  ));

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-[20px]">
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 md:px-8">
          <div className="flex items-center gap-8">
            <Logo />
            <div className="hidden items-center gap-4 lg:flex">{links}</div>
          </div>
          <ButtonLink href="/profile" variant="ghost" size="sm" className="hidden lg:inline-flex" aria-label="Profile and settings">
            <User className="size-4" aria-hidden />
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
        {menuOpen && (
          <div id="mobile-menu" className="flex flex-col gap-2 bg-surface-low px-4 pb-6 pt-2 lg:hidden">
            {links}
            <Link href="/profile" className="label px-1 py-2 hover:text-ink">
              Profile
            </Link>
          </div>
        )}
      </header>

      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:px-8 md:py-14">
        {children}
      </main>

      <footer className="bg-surface-lowest">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-xs text-ink-subtle md:flex-row md:items-center md:justify-between md:px-8">
          <span>ReadUp: read faster, understand more.</span>
          <span>Speed means nothing without understanding.</span>
        </div>
      </footer>
    </div>
  );
}
