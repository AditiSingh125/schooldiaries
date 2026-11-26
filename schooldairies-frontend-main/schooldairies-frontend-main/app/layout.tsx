import type { Metadata } from 'next';
import { Providers } from '@/components/providers';
import '../styles/index.css';

export const metadata: Metadata = {
  title: 'School ERP Management System 🎓',
  description: 'A comprehensive, enterprise-grade School ERP system built with Next.js, React, and Tailwind CSS.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
