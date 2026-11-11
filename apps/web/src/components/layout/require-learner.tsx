'use client';

import { ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { ButtonLink } from '@/components/ui/button';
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
    return <ErrorState error={new Error(identity.error ?? undefined)} onRetry={() => window.location.reload()} />;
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
