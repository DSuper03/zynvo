import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import { getPublicEvent, getEventAccess } from '@/lib/publicDirectory';
import { descriptionToPlainText } from '@/lib/richDescription';
import PublicContentGate from '@/components/PublicContentGate';
import { PublicEventOverview } from '@/components/PublicDirectoryOverview';
import EventPageClient from './EventPageClient';
import { EventReferralLanding } from './EventReferralLanding';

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
  const previewImage = event.poster || 'https://www.zynvosocial.com/titlecard.png';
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
          url: previewImage,
          alt: event.name + ' on Zynvo',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [previewImage],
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
              rel="nofollow"
            >
              Sign in to check your access
            </Link>
          </section>
        }
      >
        <EventPageClient />
      </PublicContentGate>
    );
  const eventUrl = 'https://www.zynvosocial.com/events/' + encodeURIComponent(event.id);
  const isOnline = /online|virtual|remote/i.test(event.mode);
  const isHybrid = /hybrid/i.test(event.mode);
  const organizerName = event.clubName || event.college || 'Zynvo';
  const location = isOnline
    ? {
        '@type': 'VirtualLocation',
        url: eventUrl,
      }
    : event.venue || event.college
      ? {
          '@type': 'Place',
          name: event.venue || event.college,
          address: {
            '@type': 'PostalAddress',
            ...(event.venue ? { streetAddress: event.venue } : {}),
            ...(event.college ? { name: event.college } : {}),
            addressCountry: 'IN',
          },
        }
      : undefined;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    description: descriptionToPlainText(event.description),
    url: eventUrl,
    eventStatus: event.cancelled
      ? 'https://schema.org/EventCancelled'
      : 'https://schema.org/EventScheduled',
    eventAttendanceMode: isOnline
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : isHybrid
        ? 'https://schema.org/MixedEventAttendanceMode'
        : 'https://schema.org/OfflineEventAttendanceMode',
    ...(event.startDate ? { startDate: event.startDate } : {}),
    ...(event.endDate ? { endDate: event.endDate } : {}),
    ...(event.poster ? { image: [event.poster] } : {}),
    ...(location ? { location } : {}),
    organizer: {
      '@type': 'Organization',
      name: organizerName,
      url: 'https://www.zynvosocial.com',
    },
    performer: {
      '@type': 'Organization',
      name: organizerName,
      url: 'https://www.zynvosocial.com',
    },
    offers: {
      '@type': 'Offer',
      url: eventUrl,
      // Free events are priced at 0; paid events only carry a price when the
      // organiser set one, so we never publish a wrong ticket price.
      ...(event.isPaid
        ? event.price
          ? { price: String(event.price) }
          : {}
        : { price: '0' }),
      priceCurrency: 'INR',
      availability: event.cancelled
        ? 'https://schema.org/SoldOut'
        : 'https://schema.org/InStock',
      ...(event.createdAt || event.updatedAt
        ? { validFrom: event.createdAt || event.updatedAt }
        : {}),
      ...(event.applicationEndDate
        ? { validThrough: event.applicationEndDate }
        : {}),
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <Suspense fallback={null}>
        <EventReferralLanding eventId={event.id} />
      </Suspense>
      <PublicContentGate publicContent={<PublicEventOverview event={event} />}>
        <EventPageClient />
      </PublicContentGate>
    </>
  );
}
