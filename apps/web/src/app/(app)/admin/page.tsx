import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { AdminDashboard } from '@/features/admin/admin-dashboard';

export const metadata: Metadata = { title: 'Content admin' };

export default function Page() {
  return (
    <RequireLearner admin>
      <AdminDashboard />
    </RequireLearner>
  );
}
