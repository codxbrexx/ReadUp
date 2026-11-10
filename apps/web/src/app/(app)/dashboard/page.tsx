import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { DashboardScreen } from '@/features/dashboard/dashboard-screen';

export const metadata: Metadata = { title: 'Today' };

export default function Page() {
  return (
    <RequireLearner>
      <DashboardScreen />
    </RequireLearner>
  );
}
