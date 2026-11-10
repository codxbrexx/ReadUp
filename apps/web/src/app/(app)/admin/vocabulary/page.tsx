import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { DictionaryManager } from '@/features/admin/dictionary-manager';

export const metadata: Metadata = { title: 'Dictionary admin' };

export default function Page() {
  return (
    <RequireLearner admin>
      <DictionaryManager />
    </RequireLearner>
  );
}
