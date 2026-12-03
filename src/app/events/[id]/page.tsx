import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPublicEvent, getEventAccess } from '@/lib/publicDirectory';
import { descriptionToPlainText } from '@/lib/richDescription';
import PublicContentGate from '@/components/PublicContentGate';
import { PublicEventOverview } from '@/components/PublicDirectoryOverview';
import EventPageClient from './EventPageClient';

export const revalidate = 300;
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const event = await getPublicEvent(id);
  if (!event)
    return {
      title: 'Event not found',
      robots: { index: false, follow: false },
    };
  const title = event.name + ' | Zynvo';
  const description = descriptionToPlainText(event.description).slice(0, 180);
  const url = 'https://www.zynvosocial.com/events/' + encodeURIComponent(event.id);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      images: [
        {
          url: '/events/' + encodeURIComponent(event.id) + '/opengraph-image',
          width: 1200,
          height: 630,
          alt: event.name + ' on Zynvo',
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/events/' + encodeURIComponent(event.id) + '/opengraph-image'],
    },
  };
}
export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { found, event } = await getEventAccess(id);
  if (!found) notFound();
  if (!event)
    return (
      <PublicContentGate
        publicContent={
          <section className="mx-auto max-w-3xl py-12 text-zinc-200">
            <h1 className="text-2xl font-semibold">
              This event is not publicly listed
            </h1>
            <Link
              className="mt-5 inline-block text-yellow-300"
              href={
                '/auth/signin?returnTo=' + encodeURIComponent('/events/' + id)
              }
            >
              Sign in to check your access
            </Link>
          </section>
        }
      >
        <EventPageClient />
      </PublicContentGate>
    );
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    ...(event.cancelled ? { eventStatus: 'https://schema.org/EventCancelled' } : {}),
    description: descriptionToPlainText(event.description),
    url: 'https://www.zynvosocial.com/events/' + event.id,
    ...(event.startDate ? { startDate: event.startDate } : {}),
    ...(event.endDate ? { endDate: event.endDate } : {}),
    ...(event.poster ? { image: event.poster } : {}),
    ...(event.venue
      ? {
          location: {
            '@type': 'Place',
            name: event.venue,
            address: event.college,
          },
        }
      : {}),
    ...(event.clubName
      ? { organizer: { '@type': 'Organization', name: event.clubName } }
      : {}),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <PublicContentGate publicContent={<PublicEventOverview event={event} />}>
        <EventPageClient />
      </PublicContentGate>
    </>
  );
}
