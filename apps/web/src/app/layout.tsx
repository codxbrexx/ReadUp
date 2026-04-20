import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ReadUp — English Reading Practice',
  description:
    'Improve your English reading speed, comprehension, and vocabulary with ReadUp. Structured practice from beginner to advanced.',
  keywords: ['english reading', 'reading practice', 'reading speed', 'comprehension', 'vocabulary'],
  authors: [{ name: 'ReadUp' }],
  openGraph: {
    title: 'ReadUp — English Reading Practice',
    description: 'Improve your English reading speed, comprehension, and vocabulary.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} h-full`}>
      <body className="min-h-full flex flex-col antialiased font-plus-jakarta">
        {children}
      </body>
    </html>
  );
}
