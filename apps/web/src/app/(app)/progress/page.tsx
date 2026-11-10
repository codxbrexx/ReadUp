import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { ProgressScreen } from '@/features/progress/progress-screen';

export const metadata: Metadata = { title: 'Progress' };

export default function Page() {
  return (
    <RequireLearner>
      <ProgressScreen />
    </RequireLearner>
  );
}
