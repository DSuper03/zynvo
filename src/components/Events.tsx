import Link from 'next/link';
import { ArrowRight, CalendarDays } from 'lucide-react';
import Reveal from '@/components/landing/Reveal';

export default function Events() {
  return (
    <section
      className="bg-yellow-300 px-5 py-20 sm:py-24"
      aria-labelledby="campus-events-title"
    >
      <Reveal className="mx-auto max-w-4xl">
        <div className="relative overflow-hidden rounded-3xl bg-black p-8 text-center sm:p-12">
          <p className="inline-flex items-center gap-2 rounded-full border border-yellow-300/40 px-3 py-1 text-xs font-bold uppercase tracking-widest text-yellow-300">
            <CalendarDays aria-hidden="true" className="h-3.5 w-3.5" />
            Campus Events &amp; Clubs
          </p>
          <h2
            id="campus-events-title"
            className="mt-5 text-3xl font-black tracking-tight text-white sm:text-5xl"
          >
            Explore campus life on Zynvo
          </h2>
          <p className="mt-4 text-white/70">
            Your one place for campus, clubs and events.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/for-students"
              className="rounded-full border-2 border-white/25 px-6 py-3 font-semibold text-white transition-colors hover:border-yellow-300 hover:text-yellow-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              For students
            </Link>
            <Link
              href="/auth/signup"
              className="group inline-flex items-center gap-2 rounded-full bg-yellow-300 px-6 py-3 font-bold text-black transition hover:-translate-y-0.5 hover:bg-yellow-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              Join free
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
