import type { Metadata } from 'next';
import { PracticeScreen } from '@/features/practice/practice-screen';

export const metadata: Metadata = { title: 'Practice' };

export function generateStaticParams() {
  return [{ id: '_' }];
}

export default async function PracticePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PracticeScreen key={id} passageId={id} />;
}
