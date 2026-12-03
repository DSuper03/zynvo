import { getPublicEvent } from '@/lib/publicDirectory';
import { shareCard, shareSize } from '@/lib/seo/shareCard';

export const alt = 'Zynvo event';
export const size = shareSize;
export const contentType = 'image/png';

export default async function EventShareImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const event = await getPublicEvent(id);
    if (event) {
      const when = event.startDate
        ? new Date(event.startDate).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'Asia/Kolkata',
          })
        : '';
      return shareCard({
        kicker: event.clubName || 'Campus event',
        title: event.name,
        detail: [when, event.college].filter(Boolean).join(' · '),
      });
    }
  } catch {
    // A branded card is still a valid preview when the directory is down.
  }
  return shareCard({ kicker: 'Campus events', title: 'Event on Zynvo' });
}
