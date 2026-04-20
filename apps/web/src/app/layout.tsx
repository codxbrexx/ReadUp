// Root layout — entry shell rendered by Next.js for every route.
// Font loading, global metadata, and Toaster live here.
// See: https://nextjs.org/docs/app/api-reference/file-conventions/layout
import type { Metadata } from 'next';
import { Inter, Newsreader } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'], variable: '--font-label' });

const newsreader = Newsreader({
  variable: '--font-headline',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ReadUp — English Reading Practice',
  description: 'Improve your English reading speed, comprehension, and vocabulary.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn('h-full dark', inter.variable, newsreader.variable)}>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col antialiased selection:bg-primary selection:text-on-primary">
        {children}
        <Toaster position="top-right" theme="dark" />
      </body>
    </html>
  );
}
