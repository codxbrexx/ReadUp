import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { OnboardingScreen } from '@/features/onboarding/onboarding-screen';

export const metadata: Metadata = { title: 'Get started' };

export default function Page() {
  return (
    <RequireLearner allowIncompleteOnboarding>
      <OnboardingScreen />
    </RequireLearner>
  );
}
