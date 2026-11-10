import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { VocabularyScreen } from '@/features/vocabulary/vocabulary-screen';

export const metadata: Metadata = { title: 'Vocabulary' };

export default function Page() {
  return (
    <RequireLearner>
      <VocabularyScreen />
    </RequireLearner>
  );
}
