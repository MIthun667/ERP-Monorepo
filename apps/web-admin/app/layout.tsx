import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AppProviders } from '../components/providers/app-providers';

import './globals.css';

export const metadata: Metadata = {
  title: 'ERP Admin Workspace',
  description: 'Enterprise administration shell',
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--app-bg)] font-sans text-[var(--app-fg)] antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
