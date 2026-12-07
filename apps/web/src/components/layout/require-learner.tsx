'use client';

import { ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { EmptyState, ErrorState, PageSpinner } from '@/components/ui/feedback';
import { useIdentity } from '@/features/auth/auth-store';
import { useProfile } from '@/features/auth/use-profile';

/** Identity and onboarding gate for learner pages. The API enforces the same rules; this only decides what to render. */
export function RequireLearner({
  children,
  admin = false,
  allowIncompleteOnboarding = false,
}: {
  children: ReactNode;
  admin?: boolean;
  allowIncompleteOnboarding?: boolean;
}) {
  const router = useRouter();
  const identity = useIdentity();
  const profile = useProfile();
  const needsOnboarding = Boolean(profile.data && !profile.data.onboarded && !allowIncompleteOnboarding);

  useEffect(() => {
    if (needsOnboarding) router.replace('/onboarding');
  }, [needsOnboarding, router]);

  if (identity.status === 'error') {
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const isSetupMissing = Boolean(identity.error?.includes('Firebase Console'));
    return (
      <div className="space-y-4">
        <ErrorState error={new Error(identity.error ?? undefined)} onRetry={() => window.location.reload()} />
        <Panel className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-sans text-base font-semibold text-ink">Continue with device-local workshops</h2>
            <p className="text-sm text-ink-muted">
              While cloud sign-in is unavailable, you can still use ReadUp&apos;s interactive reading, decoding,
              spelling, and game studios directly on this device.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href="/learn" variant="secondary" size="sm">
              First reading lessons
            </ButtonLink>
            <ButtonLink href="/read" variant="secondary" size="sm">
              Reading room
            </ButtonLink>
            <ButtonLink href="/explore" variant="secondary" size="sm">
              Explore levels
            </ButtonLink>
            <ButtonLink href="/spelling" variant="secondary" size="sm">
              Spelling studio
            </ButtonLink>
            <ButtonLink href="/games" variant="secondary" size="sm">
              Reading games
            </ButtonLink>
            {isSetupMissing && projectId && !projectId.startsWith('demo-') && (
              <a
                href={`https://console.firebase.google.com/project/${encodeURIComponent(projectId)}/authentication`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8.5 items-center rounded-lg border border-outline bg-surface-lowest px-3.5 text-xs font-medium text-ink transition-colors hover:bg-surface-mid"
              >
                Open Firebase Authentication Console ↗
              </a>
            )}
          </div>
        </Panel>
      </div>
    );
  }
  if (identity.status === 'loading' || profile.isPending || needsOnboarding) return <PageSpinner />;
  if (profile.isError || !profile.data) {
    return (
      <ErrorState
        error={profile.error ?? new Error('Unable to load your profile right now. Please try again.')}
        onRetry={() => void profile.refetch()}
      />
    );
  }

  if (admin && profile.data.role !== 'ADMIN') {
    return (
      <EmptyState
        icon={<ShieldAlert className="size-7" />}
        title="Administrators only"
        action={
          <ButtonLink href="/profile" variant="secondary">
            Find your learner ID
          </ButtonLink>
        }
      >
        Content tools are limited to administrators. To grant access, run pnpm make-admin with the learner ID shown on
        your profile.
      </EmptyState>
    );
  }
  return children;
}
