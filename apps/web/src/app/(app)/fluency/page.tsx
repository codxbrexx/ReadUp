import type { Metadata } from 'next';
import { FluencyScreen } from '@/features/fluency/fluency-screen';

export const metadata: Metadata = {
  title: 'Fluency Studio',
  description: 'Phrase-grouped reading, repeated-reading transfer checks, and optional private oral rehearsal.',
};

export default function FluencyPage() {
  return <FluencyScreen />;
}

