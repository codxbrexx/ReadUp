import type { Metadata } from 'next';
import { RequireLearner } from '@/components/layout/require-learner';
import { PassageEditor } from '@/features/admin/passage-editor';

export const metadata: Metadata = { title: 'Edit passage' };

export function generateStaticParams() {
  return [{ id: '_' }];
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireLearner admin>
      <PassageEditor passageId={id} />
    </RequireLearner>
  );
}
