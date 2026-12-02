import type { Metadata } from 'next';
import Link from 'next/link';
import EditorialShell from '@/components/EditorialShell';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
export const metadata: Metadata = {
  title: 'About Zynvo',
  description:
    'What Zynvo does, how campus event and club information is provided, and how to contact the team.',
  alternates: { canonical: 'https://www.zynvosocial.com/about' },
};
export default function AboutPage() {
  return (
    <EditorialShell>
      <article className="mx-auto max-w-3xl space-y-7 text-base leading-8 text-zinc-700">
        <Breadcrumbs
          tone="light"
          items={[
            { name: 'Home', path: '/' },
            { name: 'About', path: '/about' },
          ]}
        />
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          About Zynvo
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
          A home for campus life beyond the classroom.
        </h1>
        <p>
          Zynvo helps students discover college clubs and events, and gives
          organizers a place to describe their programmes and manage
          participation. The web experience brings public event information,
          club descriptions, and practical planning guides together. Signed-in
          members can access the participation and management tools available to
          their accounts.
        </p>
        <section>
          <h2 className="mb-3 text-2xl font-semibold text-zinc-950">
            What you can find here
          </h2>
          <p>
            Event pages publish organizer-provided descriptions, dates, venue
            information, and registration details. Club pages explain the
            community and link to its public events. Our guides provide original
            checklists and templates for planning, joining, and reflecting on
            campus activities.
          </p>
        </section>
        <section>
          <h2 className="mb-3 text-2xl font-semibold text-zinc-950">
            Where the information comes from
          </h2>
          <p>
            Clubs and event organizers supply their listing information. Dates,
            eligibility, availability, and other arrangements may change. Read
            the latest event details and contact the organizer before
            travelling, paying, or relying on an unconfirmed arrangement. A
            public listing is not a guarantee of availability or an endorsement
            by a college.
          </p>
          <p className="mt-4">
            Our guides describe planning methods. Examples are illustrative and
            are not presented as accounts of real events. We do not attach
            invented attendance figures, participant quotes, or satisfaction
            scores to them.
          </p>
        </section>
        <section>
          <h2 className="mb-3 text-2xl font-semibold text-zinc-950">
            The people behind the platform
          </h2>
          <p>
            Meet the team and read how the project began on the{' '}
            <Link className="underline" href="/founders">
              founders page
            </Link>{' '}
            and{' '}
            <Link className="underline" href="/founders/story">
              founders’ story
            </Link>
            . For product questions or corrections, use our{' '}
            <Link className="underline" href="/contact">
              contact page
            </Link>{' '}
            or email zynvosocial@gmail.com.
          </p>
        </section>
        <section>
          <h2 className="mb-3 text-2xl font-semibold text-zinc-950">
            Your information and choices
          </h2>
          <p>
            Public discovery does not require an account. Registration, tickets,
            and member actions do. Read our{' '}
            <Link className="underline" href="/privacy">
              privacy policy
            </Link>{' '}
            for how information is handled, our{' '}
            <Link className="underline" href="/terms">
              terms
            </Link>{' '}
            for platform conditions, and the{' '}
            <Link className="underline" href="/delete-account">
              account deletion information
            </Link>{' '}
            if you wish to leave.
          </p>
        </section>
        <nav
          aria-label="Explore Zynvo"
          className="flex flex-wrap gap-5 font-semibold underline"
        >
          <Link href="/events">Events</Link>
          <Link href="/clubs">Clubs</Link>
          <Link href="/guides">Guides</Link>
        </nav>
      </article>
    </EditorialShell>
  );
}
