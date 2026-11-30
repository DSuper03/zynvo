import type { Metadata } from 'next';
import { getPublicDirectory } from '@/lib/publicDirectory';
import PublicContentGate from '@/components/PublicContentGate';
import { PublicDirectoryOverview } from '@/components/PublicDirectoryOverview';
import EventsPageClient from './EventsPageClient';
export const revalidate = 3600;
export const metadata: Metadata = {
  title: 'Campus events | Zynvo',
  description:
    'Explore public campus events, organizer descriptions, dates, and venues on Zynvo.',
  alternates: { canonical: 'https://www.zynvosocial.com/events' },
};
export default async function EventsPage() {
  const { events } = await getPublicDirectory();
  return (
    <PublicContentGate
      publicContent={<PublicDirectoryOverview kind="events" records={events} />}
    >
      <EventsPageClient />
    </PublicContentGate>
  );
}
