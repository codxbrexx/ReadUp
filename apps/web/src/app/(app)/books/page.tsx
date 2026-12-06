import type { Metadata } from 'next';
import { BooksScreen } from '@/features/books/books-screen';

export const metadata: Metadata = {
  title: 'Chapter Books',
  description: 'Multi-chapter graded serials with saved paragraph anchors and spoiler-safe recaps.',
};

export default function BooksPage() {
  return <BooksScreen />;
}

