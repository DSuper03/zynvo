import EventLayoutShell from './EventLayoutShell';
export default function EventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <EventLayoutShell>{children}</EventLayoutShell>;
}
