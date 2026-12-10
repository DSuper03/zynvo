import { getPublicEvent } from '@/lib/publicDirectory';

// Keep previously shared image URLs working while new links use the poster
// directly. A static image keeps the endpoint useful if event lookup fails.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let image = 'https://www.zynvosocial.com/titlecard.png';
  try {
    image = (await getPublicEvent(id))?.poster || image;
  } catch {
    // The static card remains available if the event service is unavailable.
  }
  return Response.redirect(image, 307);
}
