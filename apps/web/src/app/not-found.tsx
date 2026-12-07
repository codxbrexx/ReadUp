import { Logo } from '@/components/layout/logo';
import { ButtonLink } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo size="lg" />
      <span className="label text-primary">404</span>
      <h1 className="font-serif text-5xl text-ink">This page is not on the shelf.</h1>
      <p className="max-w-md text-sm text-ink-muted">The link may be old, or the passage may have been unpublished.</p>
      <ButtonLink href="/library" variant="secondary">
        Browse the library
      </ButtonLink>
    </main>
  );
}
