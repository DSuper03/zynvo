import { getPublicClub } from '@/lib/publicDirectory';
import { shareCard, shareSize } from '@/lib/seo/shareCard';

export const alt = 'Zynvo club';
export const size = shareSize;
export const contentType = 'image/png';

export default async function ClubShareImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const club = await getPublicClub(id);
    if (club) {
      return shareCard({
        kicker: club.category || 'Campus club',
        title: club.name,
        detail: club.college,
      });
    }
  } catch {
    // A branded card is still a valid preview when the directory is down.
  }
  return shareCard({ kicker: 'College clubs', title: 'Club on Zynvo' });
}
