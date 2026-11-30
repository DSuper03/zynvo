import Link from 'next/link';
import type { PublicClub, PublicEvent } from '@/lib/publicDirectoryData';
import TextWithLinks from '@/components/TextWithLinks';
import { descriptionToPlainText } from '@/lib/richDescription';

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
      <Link href="/events" className="text-sm text-yellow-300">
        All events
      </Link>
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
      {event.poster && (
        <img
          src={event.poster}
          alt={event.name + ' event poster'}
          loading="lazy"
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
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          className={linkClass}
          href={'/auth/signin?returnTo=' + encodeURIComponent(path)}
        >
          Sign in for registration details
        </Link>
        <Link
          href="/guides/college-event-registration"
          className="self-center text-sm text-yellow-300"
        >
          What to check before registering
        </Link>
      </div>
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
  return (
    <article className="mx-auto max-w-4xl px-4 py-8 text-zinc-200">
      <Link href="/clubs" className="text-sm text-yellow-300">
        All clubs
      </Link>
      <div className="mt-6 flex items-start gap-5">
        {club.image && (
          <img
            src={club.image}
            alt=""
            loading="lazy"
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
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold text-white">
          Events from this club
        </h2>
        {events.length ? (
          <ul className="space-y-3">
            {events.map((event) => (
              <li key={event.id}>
                <Link
                  href={'/events/' + event.id}
                  className="block rounded-xl border border-zinc-800 p-4 hover:border-zinc-500"
                >
                  <h3 className="font-medium text-white">{event.name}</h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    {publicDate(event.startDate)} · {event.venue || event.mode}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-zinc-400">
            No public events are currently listed for this club.
          </p>
        )}
      </section>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          className={linkClass}
          href={
            '/auth/signup?redirect_url=' +
            encodeURIComponent('/clubs/' + club.id)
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
