import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublicClub, getPublicDirectory } from '@/lib/publicDirectory';
import { descriptionToPlainText } from '@/lib/richDescription';
import PublicContentGate from '@/components/PublicContentGate';
import { PublicClubOverview } from '@/components/PublicDirectoryOverview';
import ClubPageClient from './ClubPageClient';
export const revalidate = 3600;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const club = await getPublicClub(id);
  if (!club)
    return { title: 'Club not found', robots: { index: false, follow: false } };
  const title = club.name + ' | Zynvo';
  const description = descriptionToPlainText(club.description).slice(0, 180);
  const url = 'https://www.zynvosocial.com/clubs/' + encodeURIComponent(club.id);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      ...(club.image ? { images: [club.image] } : {}),
    },
  };
}
export default async function ClubPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const club = await getPublicClub(id);
  if (!club) notFound();
  const { events } = await getPublicDirectory();
  return (
    <PublicContentGate
      publicContent={
        <PublicClubOverview
          club={club}
          events={events.filter((event) => event.clubId === club.id)}
        />
      }
    >
      <ClubPageClient />
    </PublicContentGate>
  );
}
