import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EditorialShell from '@/components/EditorialShell';
import { guides, GUIDE_PUBLISHED } from '@/content/guides';
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) return { title: 'Guide not found', robots: { index: false } };
  const url = 'https://www.zynvosocial.com/guides/' + guide.slug;
  return {
    title: guide.title + ' | Zynvo Guides',
    description: guide.summary,
    authors: [{ name: 'Anirban Ghosh' }],
    alternates: { canonical: url },
    openGraph: {
      title: guide.title,
      description: guide.summary,
      url,
      type: 'article',
      publishedTime: GUIDE_PUBLISHED,
      authors: ['Anirban Ghosh'],
    },
  };
}
export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.summary,
    datePublished: GUIDE_PUBLISHED,
    author: {
      '@type': 'Person',
      name: 'Anirban Ghosh',
      url: 'https://www.zynvosocial.com/about',
    },
    publisher: { '@type': 'Organization', name: 'Zynvo' },
    mainEntityOfPage: 'https://www.zynvosocial.com/guides/' + guide.slug,
  };
  return (
    <EditorialShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <article className="mx-auto max-w-3xl">
        <Link
          href="/guides"
          className="text-sm font-medium underline underline-offset-4"
        >
          All guides
        </Link>
        <p className="mt-7 text-xs font-semibold uppercase tracking-wider text-amber-800">
          By Anirban Ghosh ? Published {GUIDE_PUBLISHED}
        </p>
        <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {guide.title}
        </h1>
        <p className="mt-6 text-lg leading-8 text-zinc-600">{guide.summary}</p>
        <nav
          aria-label="In this guide"
          className="my-9 rounded-2xl border border-zinc-200 bg-white p-5"
        >
          <h2 className="font-semibold">In this guide</h2>
          <ol className="mt-3 list-inside list-decimal space-y-2 text-sm">
            {guide.sections.map((section, index) => (
              <li key={section.heading}>
                <a
                  href={'#section-' + index}
                  className="underline underline-offset-4"
                >
                  {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {guide.sections.map((section, index) => (
          <section
            id={'section-' + index}
            key={section.heading}
            className="mb-10 scroll-mt-6"
          >
            <h2 className="text-2xl font-semibold tracking-tight">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 70)}
                className="mt-4 text-base leading-8 text-zinc-700"
              >
                {paragraph}
              </p>
            ))}
            {section.checklist && (
              <ul className="mt-5 list-outside list-disc space-y-3 rounded-2xl border border-amber-200 bg-yellow-50 py-5 pl-10 pr-5 text-sm leading-7">
                {section.checklist.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <aside className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Put the plan into practice</h2>
          <p className="mt-2 text-sm leading-7 text-zinc-600">
            Explore organizer-provided listings, read the full details, and
            check eligibility before joining. For a correction to this guide,
            contact the Zynvo team.
          </p>
          <div className="mt-4 flex flex-wrap gap-5 text-sm font-semibold underline underline-offset-4">
            <Link href="/events">Browse events</Link>
            <Link href="/clubs">Explore clubs</Link>
            <Link href="/contact">Suggest a correction</Link>
          </div>
        </aside>
        <section className="mt-9">
          <h2 className="font-semibold">Keep reading</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {guides
              .filter((item) => item.slug !== slug)
              .slice(0, 3)
              .map((item) => (
                <li key={item.slug}>
                  <Link
                    className="underline underline-offset-4"
                    href={'/guides/' + item.slug}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      </article>
    </EditorialShell>
  );
}
