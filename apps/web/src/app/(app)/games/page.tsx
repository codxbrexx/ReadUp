import type { Metadata } from 'next';
import { ReadingGames } from '@/features/reading-room/reading-games';

export const metadata: Metadata = { title: 'Reading games' };

export default function GamesPage() {
  return <ReadingGames />;
}
