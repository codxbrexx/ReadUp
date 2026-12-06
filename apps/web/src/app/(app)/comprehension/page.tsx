import type { Metadata } from 'next';
import { ComprehensionHub } from '@/features/comprehension/comprehension-hub';

export const metadata: Metadata = {
  title: 'Comprehension Lab',
  description: 'Sequencing, summary writing with revision history, source comparison, and mixed-format tables.',
};

export default function ComprehensionPage() {
  return <ComprehensionHub />;
}

