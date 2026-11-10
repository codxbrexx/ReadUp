import type { Metadata, Viewport } from 'next';
import { Inter, Newsreader } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const newsreader = Newsreader({ subsets: ['latin'], variable: '--font-newsreader', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'ReadUp: read faster, understand more', template: '%s · ReadUp' },
  description:
    'A training gym for English reading. Measure your real reading speed, check your understanding, and get a clear next step after every session.',
};

export const viewport: Viewport = {
  themeColor: '#0c0e12',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
