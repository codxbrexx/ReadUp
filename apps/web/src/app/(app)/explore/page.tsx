import type { Metadata } from 'next';
import { ExploreScreen } from '@/features/explore/explore-screen';

export const metadata: Metadata = {
  title: 'Explore Levels',
  description: 'Preview Foundations to C2 reading and spelling tasks, parallel multi-level stories, and an optional quick sampler.',
};

export default function ExplorePage() {
  return <ExploreScreen />;
}

