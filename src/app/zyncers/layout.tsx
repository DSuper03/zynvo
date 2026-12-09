import AppShell from '@/components/AppShell';

export default function ZyncersLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
