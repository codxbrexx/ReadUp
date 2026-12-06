import type { Metadata } from 'next';
import { SpellingStudio } from '@/features/spelling/spelling-studio';

export const metadata: Metadata = {
  title: 'Spelling Studio',
  description: 'Independent spelling practice: sound boxes, patterns, dictation, proofreading, and delayed review.',
};

export default function SpellingPage() {
  return <SpellingStudio />;
}

