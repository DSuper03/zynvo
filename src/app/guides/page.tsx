import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Clock } from 'lucide-react';
import LandingHeader from '@/components/landingHeader';
import Footer from '@/components/Footer';
import {
  guideReadingMinutes,
  guideVisual,
} from '@/components/guides/guideVisuals';
import { guides } from '@/content/guides';

export const metadata: Metadata = {
  title: 'Campus event and club guides | Zynvo',
  description:
    'Practical, original checklists and templates for planning college events, choosing clubs, registration, check-in, promotion, and handovers.',
  alternates: { canonical: 'https://www.zynvosocial.com/guides' },
};

export default function GuidesPage() {
  const [featured, ...rest] = guides;
  const FeaturedIcon = guideVisual(featured.slug).Icon;

  return (
    <div className="min-h-screen bg-black text-black">
      <LandingHeader />

      <main id="main-content">
        <header className="relative overflow-hidden bg-yellow-300 px-5 pb-16 pt-32 sm:pb-20 sm:pt-40">
          <div className="mx-auto grid max-w-6xl items-end gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="inline-flex -rotate-2 rounded-md bg-black px-2.5 py-1 text-xs font-black uppercase tracking-widest text-yellow-300">
                The campus toolkit
              </p>
              <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.02] tracking-tight sm:text-6xl">
                Less guesswork. Better campus moments.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-black/75 sm:text-lg">
                Practical guides for students and club organizers. Each guide
                includes decisions to make, questions to ask, and a checklist
                you can adapt to your institution. Examples are illustrative
                planning tools, not reports of real events.
              </p>
              <p className="mt-6 text-sm font-bold text-black/70">
                {guides.length} guides · Free to use · Updated regularly
              </p>
            </div>
            <Image
              src="/peeps/peep-standing-pointing.svg"
              alt=""
              width={309}
              height={652}
              priority
              className="hidden h-64 w-auto md:block"
            />
          </div>
        </header>

        <section aria-label="All guides" className="px-5 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <Link
              href={'/guides/' + featured.slug}
              className="group grid gap-6 rounded-3xl border-2 border-yellow-300 p-6 text-white transition-colors hover:bg-yellow-300 hover:text-black focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300/60 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center"
            >
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-yellow-300 text-black transition-colors group-hover:bg-black group-hover:text-yellow-300">
                <FeaturedIcon aria-hidden="true" className="h-8 w-8" />
              </span>
              <span>
                <span className="text-xs font-black uppercase tracking-widest text-yellow-300 group-hover:text-black/70">
                  Start here · Guide 01
                </span>
                <h2 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-white/70 group-hover:text-black/75">
                  {featured.summary}
                </p>
              </span>
              <span className="inline-flex items-center gap-2 text-sm font-black">
                Read the guide
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </Link>

            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((guide, index) => {
                const { Icon, tag } = guideVisual(guide.slug);
                return (
                  <li key={guide.slug}>
                    <Link
                      href={'/guides/' + guide.slug}
                      className="group flex h-full flex-col rounded-3xl border-2 border-black bg-yellow-300 p-6 transition duration-200 hover:-translate-y-1 hover:bg-yellow-400 hover:shadow-[8px_8px_0_rgba(253,224,71,0.35)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white motion-reduce:hover:translate-y-0"
                    >
                      <span className="flex items-center justify-between">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-black text-yellow-300 transition-transform group-hover:-rotate-6">
                          <Icon aria-hidden="true" className="h-5 w-5" />
                        </span>
                        <span className="font-mono text-sm font-black text-black/40">
                          {String(index + 2).padStart(2, '0')}
                        </span>
                      </span>
                      <span className="mt-5 text-[11px] font-black uppercase tracking-widest text-black/60">
                        {tag}
                      </span>
                      <h2 className="mt-1 text-lg font-black leading-snug">
                        {guide.title}
                      </h2>
                      <p className="mt-3 flex-1 text-sm leading-7 text-black/75">
                        {guide.summary}
                      </p>
                      <span className="mt-5 flex items-center justify-between border-t-2 border-black/10 pt-4 text-sm font-black">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-black/60">
                          <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                          {guideReadingMinutes(guide)} min read
                        </span>
                        <span className="inline-flex items-center gap-1">
                          Read
                          <ArrowUpRight
                            aria-hidden="true"
                            className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          />
                        </span>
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
