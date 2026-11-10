import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { ProfileScreen } from '@/features/profile/profile-screen';

export const metadata: Metadata = { title: 'Profile' };

export default function Page() {
  return (
    <RequireLearner>
      <ProfileScreen />
    </RequireLearner>
  );
}
