import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { PassageEditor } from '@/features/admin/passage-editor';

export const metadata: Metadata = { title: 'New passage' };

export default function Page() {
  return (
    <RequireLearner admin>
      <PassageEditor />
    </RequireLearner>
  );
}
