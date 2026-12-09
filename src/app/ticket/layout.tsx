import AppShell from '@/components/AppShell';

export default function TicketLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}
