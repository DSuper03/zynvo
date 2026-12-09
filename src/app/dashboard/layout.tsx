import type { Metadata } from 'next';
export const metadata: Metadata = { robots: { index: false, follow: false } };

import AppShell from '@/components/AppShell';

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
