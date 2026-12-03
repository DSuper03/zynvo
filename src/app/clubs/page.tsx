import type { Metadata } from 'next';
import { getPublicDirectory } from '@/lib/publicDirectory';
import PublicContentGate from '@/components/PublicContentGate';
import { PublicDirectoryOverview } from '@/components/PublicDirectoryOverview';
import ClubsPageClient from './ClubsPageClient';
export const revalidate = 3600;
export const metadata: Metadata = {
  title: 'College clubs | Zynvo',
  description:
    'Browse college clubs, their organizer-provided descriptions, and public events on Zynvo.',
  alternates: { canonical: 'https://www.zynvosocial.com/clubs' },
};
export default async function ClubsPage() {
  const { clubs } = await getPublicDirectory();
  return (
    <PublicContentGate
      publicContent={<PublicDirectoryOverview kind="clubs" records={clubs} />}
    >
      <ClubsPageClient />
    </PublicContentGate>
  );
}
