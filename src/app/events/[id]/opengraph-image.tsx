import { getPublicEvent } from '@/lib/publicDirectory';
import { shareCard, shareSize } from '@/lib/seo/shareCard';

export const alt = 'Zynvo event';
export const size = shareSize;
export const contentType = 'image/png';

// Event uploads are hosted on ImageKit. Fetching only from that host also
// prevents a poster URL from making the image renderer request arbitrary URLs.
async function loadPoster(url?: string): Promise<string | undefined> {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'ik.imagekit.io' || parsed.port) return undefined;
    const response = await fetch(parsed.toString(), {
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    const type = response.headers.get('content-type')?.split(';')[0].toLowerCase();
    const length = Number(response.headers.get('content-length'));
    if (!response.ok || !type || !['image/png', 'image/jpeg'].includes(type) || length > 5_000_000 || !response.body) return undefined;
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 5_000_000) {
        await reader.cancel();
        return undefined;
      }
      chunks.push(value);
    }
    let binary = '';
    for (const chunk of chunks) {
      for (let i = 0; i < chunk.length; i += 8192) {
        binary += String.fromCharCode(...chunk.subarray(i, i + 8192));
      }
    }
    return `data:${type};base64,${btoa(binary)}`;
  } catch {
    return undefined;
  }
}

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
        poster: await loadPoster(event.poster),
      });
    }
  } catch {
    // A branded card is still a valid preview when the directory is down.
  }
  return shareCard({ kicker: 'Campus events', title: 'Event on Zynvo' });
}
