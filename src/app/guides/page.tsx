import type { Metadata } from 'next';
import Link from 'next/link';
import EditorialShell from '@/components/EditorialShell';
import { guides } from '@/content/guides';
export const metadata: Metadata = {
  title: 'Campus event and club guides | Zynvo',
  description:
    'Practical, original checklists and templates for planning college events, choosing clubs, registration, check-in, promotion, and handovers.',
  alternates: { canonical: 'https://www.zynvosocial.com/guides' },
};
export default function GuidesPage() {
  return (
    <EditorialShell>
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
        The campus toolkit
      </p>
      <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
        Less guesswork. Better campus moments.
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-8 text-zinc-600">
        Practical guides for students and club organizers. Each guide includes
        decisions to make, questions to ask, and a checklist you can adapt to
        your institution. Examples are illustrative planning tools, not reports
        of real events.
      </p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {guides.map((guide, index) => (
          <article
            key={guide.slug}
            className="rounded-2xl border border-zinc-200 bg-white p-6"
          >
            <p className="text-xs font-semibold text-amber-800">
              Guide {String(index + 1).padStart(2, '0')}
            </p>
            <h2 className="mt-3 text-xl font-semibold">
              <Link href={'/guides/' + guide.slug} className="hover:underline">
                {guide.title}
              </Link>
            </h2>
            <p className="mt-3 text-sm leading-7 text-zinc-600">
              {guide.summary}
            </p>
            <Link
              href={'/guides/' + guide.slug}
              className="mt-5 inline-block text-sm font-semibold underline underline-offset-4"
            >
              Read the guide
            </Link>
          </article>
        ))}
      </div>
    </EditorialShell>
  );
}
