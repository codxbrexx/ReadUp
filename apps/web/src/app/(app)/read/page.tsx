import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Spinner } from '@/components/ui/feedback';
import { ReadingRoom } from '@/features/reading-room/reading-room';

export const metadata: Metadata = { title: 'Reading room' };

export default function ReadPage() {
  return (
    <Suspense fallback={<Spinner label="Opening reader" />}>
      <ReadingRoom />
    </Suspense>
  );
}
