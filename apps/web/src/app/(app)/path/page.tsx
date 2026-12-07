import type { Metadata } from 'next';
import { PathScreen } from '@/features/path/path-screen';

export const metadata: Metadata = {
  title: 'Learning Path & Habits',
  description: 'Personal next activity planner based on due reviews, skill evidence, time budget, and gentle habits.',
};

export default function PathPage() {
  return <PathScreen />;
}

