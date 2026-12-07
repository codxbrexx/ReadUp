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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://readup-app.web.app'),
  applicationName: 'ReadUp',
  title: { default: 'ReadUp: read faster, understand more', template: '%s · ReadUp' },
  description:
    'A training gym for English reading. Measure your real reading speed, check your understanding, and get a clear next step after every session.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'ReadUp',
    title: 'ReadUp: read faster, understand more',
    description:
      'A training gym for English reading. Measure your real reading speed, check your understanding, and get a clear next step after every session.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ReadUp — Read faster. Understand more.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ReadUp: read faster, understand more',
    description:
      'A training gym for English reading. Measure your real reading speed, check your understanding, and get a clear next step after every session.',
    images: ['/og-image.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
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
