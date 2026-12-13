import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PenLine,
} from 'lucide-react';
import LandingHeader from '@/components/landingHeader';
import Footer from '@/components/Footer';
import {
  guideReadingMinutes,
  guideVisual,
} from '@/components/guides/guideVisuals';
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
  const { Icon, tag } = guideVisual(guide.slug);
  const related = guides.filter((item) => item.slug !== slug).slice(0, 3);
  const linkFocus =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2';

  return (
    <div className="min-h-screen bg-white text-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
      <LandingHeader />

      <main id="main-content">
        <header className="bg-yellow-300 px-5 pb-14 pt-32 sm:pb-16 sm:pt-40">
          <div className="mx-auto max-w-6xl">
            <Link
              href="/guides"
              className={`group inline-flex items-center gap-1.5 rounded text-sm font-bold hover:underline ${linkFocus} focus-visible:ring-offset-yellow-300`}
            >
              <ArrowLeft
                aria-hidden="true"
                className="h-4 w-4 transition-transform group-hover:-translate-x-0.5"
              />
              All guides
            </Link>
            <div className="mt-8 flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-black text-yellow-300">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <span className="text-xs font-black uppercase tracking-widest text-black/70">
                {tag}
              </span>
            </div>
            <h1 className="mt-5 max-w-4xl text-3xl font-black leading-[1.05] tracking-tight sm:text-5xl">
              {guide.title}
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-black/75">
              {guide.summary}
            </p>
            <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold uppercase tracking-wider text-black/70">
              <span className="inline-flex items-center gap-1.5">
                <PenLine aria-hidden="true" className="h-3.5 w-3.5" />
                By Anirban Ghosh
              </span>
              <span>Published {GUIDE_PUBLISHED}</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                {guideReadingMinutes(guide)} min read
              </span>
            </p>
          </div>
        </header>

        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-12 sm:py-16 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav
            aria-label="In this guide"
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <h2 className="text-xs font-black uppercase tracking-widest text-black/60">
              In this guide
            </h2>
            <ol className="mt-4 space-y-1 border-l-2 border-black/10 text-sm">
              {guide.sections.map((section, index) => (
                <li key={section.heading}>
                  <a
                    href={'#section-' + index}
                    className={`-ml-0.5 block border-l-2 border-transparent py-1.5 pl-4 font-semibold text-black/70 transition-colors hover:border-black hover:text-black ${linkFocus}`}
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="max-w-[68ch]">
            {guide.sections.map((section, index) => (
              <section
                id={'section-' + index}
                key={section.heading}
                className="mb-12 scroll-mt-28"
              >
                <h2 className="flex items-baseline gap-3 text-2xl font-black tracking-tight sm:text-3xl">
                  <span
                    aria-hidden="true"
                    className="font-mono text-base text-black/30"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 70)}
                    className="mt-4 text-[17px] leading-8 text-black/80"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.checklist && (
                  <div className="mt-6 rounded-2xl border-2 border-black bg-yellow-300 p-5 shadow-[6px_6px_0_#000]">
                    <p className="text-xs font-black uppercase tracking-widest">
                      Checklist
                    </p>
                    <ul className="mt-3 space-y-3 text-sm leading-7">
                      {section.checklist.map((item) => (
                        <li key={item} className="flex gap-3">
                          <CheckCircle2
                            aria-hidden="true"
                            className="mt-1 h-4 w-4 shrink-0"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}

            <aside className="rounded-3xl bg-black p-6 text-white sm:p-8">
              <h2 className="text-xl font-black">Put the plan into practice</h2>
              <p className="mt-2 text-sm leading-7 text-white/70">
                Explore organizer-provided listings, read the full details, and
                check eligibility before joining. For a correction to this
                guide, contact the Zynvo team.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
                <Link
                  href="/events"
                  className="rounded-full bg-yellow-300 px-5 py-2.5 text-black transition-colors hover:bg-yellow-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  Browse events
                </Link>
                <Link
                  href="/clubs"
                  className="rounded-full border-2 border-white/25 px-5 py-2 transition-colors hover:border-yellow-300 hover:text-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  Explore clubs
                </Link>
                <Link
                  href="/contact"
                  className="rounded-full px-3 py-2.5 text-white/70 underline underline-offset-4 transition-colors hover:text-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                >
                  Suggest a correction
                </Link>
              </div>
            </aside>
          </article>
        </div>

        <section
          aria-labelledby="keep-reading"
          className="border-t-2 border-black/10 px-5 py-14"
        >
          <div className="mx-auto max-w-6xl">
            <h2
              id="keep-reading"
              className="text-2xl font-black tracking-tight"
            >
              Keep reading
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-3">
              {related.map((item) => {
                const visual = guideVisual(item.slug);
                return (
                  <li key={item.slug}>
                    <Link
                      href={'/guides/' + item.slug}
                      className="group flex h-full flex-col rounded-2xl border-2 border-black p-5 transition duration-200 hover:-translate-y-1 hover:bg-yellow-300 hover:shadow-[6px_6px_0_#000] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300 motion-reduce:hover:translate-y-0"
                    >
                      <span className="text-[11px] font-black uppercase tracking-widest text-black/60">
                        {visual.tag}
                      </span>
                      <span className="mt-2 flex-1 font-black leading-snug">
                        {item.title}
                      </span>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold">
                        Read
                        <ArrowUpRight
                          aria-hidden="true"
                          className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      <Footer showJourney={false} />
    </div>
  );
}
