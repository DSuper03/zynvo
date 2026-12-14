import Link from 'next/link';
import { getEventPhase } from '@/lib/eventRegistration';
import { Suspense } from 'react';
import { EventRegistrationSignIn } from '@/app/events/[id]/EventReferralLanding';
import PublicEventSections from '@/app/events/[id]/PublicEventSections';
import type { PublicClub, PublicEvent } from '@/lib/publicDirectoryData';
import TextWithLinks from '@/components/TextWithLinks';
import { descriptionToPlainText } from '@/lib/richDescription';
import { asWebp } from '@/lib/images';
import Breadcrumbs from '@/components/seo/Breadcrumbs';

export function publicDate(value?: string) {
  if (!value) return 'To be announced';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}
const linkClass =
  'inline-flex min-h-11 items-center rounded-xl bg-yellow-400 px-5 text-sm font-semibold text-black hover:bg-yellow-300';
export function PublicEventOverview({ event }: { event: PublicEvent }) {
  const path = '/events/' + event.id;
  return (
    <article className="mx-auto max-w-4xl py-6 text-zinc-200">
      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'Events', path: '/events' },
          { name: event.name, path },
        ]}
      />
      <p className="mt-6 text-xs uppercase tracking-widest text-zinc-400">
        {event.clubName || 'Campus event'}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
        {event.name}
      </h1>
      <p className="mt-4 text-sm text-zinc-400">{event.college}</p>
      <dl className="my-7 grid gap-5 rounded-2xl border border-zinc-700 bg-zinc-950 p-5 sm:grid-cols-2">
        {[
          ['Starts', publicDate(event.startDate)],
          ['Ends', publicDate(event.endDate)],
          ['Venue', event.venue || event.mode || 'To be announced'],
          ['Organizer', event.clubName || 'See event details'],
        ].map(([name, value]) => (
          <div key={name}>
            <dt className="text-xs uppercase tracking-wider text-zinc-400">
              {name}
            </dt>
            <dd className="mt-1 text-sm text-white">{value}</dd>
          </div>
        ))}
      </dl>
      <PublicEventSections key={event.id} eventId={event.id}>
        {event.poster && (
          <img
            src={asWebp(event.poster)}
            alt={event.name + ' event poster'}
            loading="lazy"
            decoding="async"
            className="mb-7 max-h-[36rem] w-full rounded-2xl bg-zinc-950 object-contain"
          />
        )}
        <h2 className="mb-3 text-xl font-semibold text-white">
          About this event
        </h2>
        <div className="text-sm leading-7">
          <TextWithLinks
            text={
              event.description ||
              'The organizer has not added a description yet.'
            }
          />
        </div>
        <p className="mt-6 text-sm text-zinc-400">
          Dates and venue are provided by the organizer. Check the latest details
          before travelling or paying. An account is required for registration and
          ticket management.
        </p>
        {event.cancelled && <p className="mt-6 font-semibold text-red-300">This event was cancelled.</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {!event.cancelled && (
            <Suspense fallback={
              <Link className={linkClass} rel="nofollow" href={'/auth/signin?returnTo=' + encodeURIComponent(path)}>
                Sign in for registration details
              </Link>
            }>
              <EventRegistrationSignIn className={linkClass} path={path} />
            </Suspense>
          )}
          <Link
            href="/guides/college-event-registration"
            className="self-center text-sm text-yellow-300"
          >
            What to check before registering
          </Link>
        </div>
      </PublicEventSections>
    </article>
  );
}
export function PublicClubOverview({
  club,
  events,
}: {
  club: PublicClub;
  events: PublicEvent[];
}) {
  const now = Date.now();
  const pastEvents = events.filter(
    (event) => getEventPhase(event, now) === 'past'
  );
  const otherEvents = events.filter((event) =>
    ['upcoming', 'active'].includes(getEventPhase(event, now))
  );
  const undatedEvents = events.filter(
    (event) => getEventPhase(event, now) === 'unknown'
  );
  const groups = [
    { title: 'Upcoming and current events', records: otherEvents },
    { title: 'Past events', records: pastEvents },
    ...(undatedEvents.length
      ? [{ title: 'Other public events', records: undatedEvents }]
      : []),
  ];
  return (
    <article className="mx-auto max-w-4xl px-4 py-8 text-zinc-200">
      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'Clubs', path: '/clubs' },
          { name: club.name, path: '/clubs/' + club.id },
        ]}
      />
      <div className="mt-6 flex items-start gap-5">
        {club.image && (
          <img
            src={asWebp(club.image)}
            alt={club.name + ' logo'}
            width={80}
            height={80}
            loading="lazy"
            decoding="async"
            className="h-20 w-20 rounded-2xl object-cover"
          />
        )}
        <div>
          <p className="text-xs uppercase tracking-widest text-yellow-300">
            {club.category || 'Campus community'}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {club.name}
          </h1>
          <p className="mt-3 text-sm text-zinc-400">{club.college}</p>
        </div>
      </div>
      <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="mb-3 text-xl font-semibold text-white">
          About the club
        </h2>
        <div className="text-sm leading-7">
          <TextWithLinks
            text={
              club.description || 'The club has not added a description yet.'
            }
          />
        </div>
      </section>
      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-zinc-800 p-5">
        <div>
          <dt className="text-sm text-zinc-400">Public events listed</dt>
          <dd className="mt-1 text-2xl font-semibold text-white">
            {events.length}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-zinc-400">Completed public events</dt>
          <dd className="mt-1 text-2xl font-semibold text-white">
            {pastEvents.length}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs leading-6 text-zinc-400">
        Counts cover this club's public event listings on Zynvo. Private events
        and member details are not included.
      </p>
      {groups.map(({ title, records }) => (
        <section key={title} className="mt-8">
          <h2 className="mb-4 text-xl font-semibold text-white">{title}</h2>
          {records.length ? (
            <ul className="space-y-3">
              {records.map((event) => (
                <li key={event.id}>
                  <Link
                    href={'/events/' + event.id}
                    className="block rounded-xl border border-zinc-800 p-4 hover:border-zinc-500"
                  >
                    <h3 className="font-medium text-white">{event.name}</h3>
                    <p className="mt-1 text-xs text-zinc-400">
                      {publicDate(event.startDate)} ?{' '}
                      {event.venue || event.mode || 'Venue to be announced'}
                    </p>
                    {event.description && (
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-zinc-300">
                        {descriptionToPlainText(event.description)}
                      </p>
                    )}
                    <span className="mt-3 inline-block text-xs text-yellow-300">
                      Read event details ?
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-400">
              {title === 'Past events'
                ? 'No completed public events are listed yet.'
                : 'No upcoming or current public events are listed yet.'}
            </p>
          )}
        </section>
      ))}
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          className={linkClass}
          rel="nofollow"
          href={
            '/auth/signup?returnTo=' + encodeURIComponent('/clubs/' + club.id)
          }
        >
          Create an account to join
        </Link>
        <Link
          href="/guides/choosing-a-college-club"
          className="self-center text-sm text-yellow-300"
        >
          How to choose a club
        </Link>
      </div>
    </article>
  );
}
export function PublicDirectoryOverview({
  kind,
  records,
}: {
  kind: 'events' | 'clubs';
  records: Array<PublicEvent | PublicClub>;
}) {
  return (
    <section className="mx-auto max-w-6xl py-6 text-zinc-200">
      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          {
            name: kind === 'events' ? 'Events' : 'Clubs',
            path: kind === 'events' ? '/events' : '/clubs',
          },
        ]}
      />
      <p className="text-xs uppercase tracking-widest text-yellow-300">
        Explore Zynvo
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-white">
        {kind === 'events' ? 'Campus events' : 'College clubs'}
      </h1>
      <p className="mb-7 mt-4 max-w-xl text-sm leading-7 text-zinc-400">
        Browse organizer-provided information before joining. Open a listing for
        its description, college, and{' '}
        {kind === 'events' ? 'dates and venue.' : 'public events.'}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {records.map((record) => (
          <Link
            key={record.id}
            href={'/' + kind + '/' + record.id}
            className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 hover:border-zinc-500"
          >
            <p className="text-xs text-zinc-400">{record.college}</p>
            <h2 className="mt-2 text-xl font-semibold text-white">
              {record.name}
            </h2>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-zinc-400">
              {descriptionToPlainText(record.description)}
            </p>
            <span className="mt-4 inline-block text-xs font-medium text-yellow-300">
              View {kind === 'events' ? 'event' : 'club'} →
            </span>
          </Link>
        ))}
      </div>
      {!records.length && (
        <p className="py-8 text-zinc-400">
          No public listings are available yet.
        </p>
      )}
    </section>
  );
}
