import type { Metadata, Viewport } from 'next';
import {
  Atkinson_Hyperlegible,
  JetBrains_Mono,
  Literata,
  Plus_Jakarta_Sans,
  Source_Serif_4,
} from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans-ui', display: 'swap' });
const literata = Literata({ subsets: ['latin'], variable: '--font-literata', display: 'swap' });
const sourceSerif = Source_Serif_4({ subsets: ['latin'], variable: '--font-editorial', display: 'swap' });
const hyperlegible = Atkinson_Hyperlegible({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-hyperlegible',
  display: 'swap',
});
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-code', display: 'swap' });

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
    <html
      lang="en"
      className={`${plusJakarta.variable} ${literata.variable} ${sourceSerif.variable} ${hyperlegible.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
