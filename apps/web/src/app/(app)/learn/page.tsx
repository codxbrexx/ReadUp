import type { Metadata } from 'next';
import { FirstLessons } from '@/features/reading-room/first-lessons';

export const metadata: Metadata = { title: 'First reading lessons' };

export default function LearnPage() {
  return <FirstLessons />;
}
