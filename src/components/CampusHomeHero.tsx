import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Users, Compass } from 'lucide-react';
import type { DiscoverPostPreview } from '@/app/discover/discoverImages';

export default function CampusHomeHero({
  posts,
}: {
  posts: DiscoverPostPreview[];
}) {
  const featured = posts.find((post) => post.image);
  return (
    <section className="bg-[#f6f1e5] px-5 pb-16 pt-28 text-zinc-950 sm:px-8 lg:pt-36">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em]">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" />
            For the days you will remember
          </p>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.02] tracking-[-0.05em] sm:text-7xl">
            College is more than a classroom
            <span className="text-amber-600">.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-zinc-600">
            Find your circle. Show up for something new. Build a campus life
            that feels like you.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/discover"
              className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-zinc-950 px-5 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              Explore Zynvo
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/auth/signup"
              className="inline-flex min-h-12 items-center rounded-xl border border-zinc-400 px-5 text-sm font-semibold hover:bg-white"
            >
              Find your people
            </Link>
          </div>
          <p className="mt-6 text-xs text-zinc-500">
            Events, clubs, and campus communities. One place to begin.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Link
            href={featured ? `/post/${featured.id}` : '/discover'}
            className="group relative col-span-2 flex min-h-64 flex-col justify-end overflow-hidden rounded-2xl bg-zinc-900 p-6 text-white sm:min-h-80"
          >
            {featured?.image && (
              <Image
                src={featured.image}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
                priority
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
            <div className="relative">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-yellow-300">
                The campus edit
              </p>
              <h2 className="max-w-sm text-2xl font-semibold leading-tight sm:text-3xl">
                {featured?.title || 'The best part of campus is the people.'}
              </h2>
              <p className="mt-3 flex items-center gap-2 text-xs text-zinc-300">
                {featured?.clubName || 'Discover campus stories'}
                <ArrowUpRight className="h-4 w-4" />
              </p>
            </div>
          </Link>
          <Link
            href="/events"
            className="rounded-2xl border border-black/10 bg-yellow-300 p-5 hover:bg-yellow-200"
          >
            <CalendarDays className="mb-5 h-6 w-6" />
            <p className="text-[10px] font-bold uppercase tracking-widest">
              Make a plan
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              Find your next event.
            </h2>
          </Link>
          <Link
            href="/clubs"
            className="rounded-2xl border border-black/10 bg-white p-5 hover:bg-zinc-50"
          >
            <Users className="mb-5 h-6 w-6" />
            <p className="text-[10px] font-bold uppercase tracking-widest">
              Find your circle
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              A club for your kind.
            </h2>
          </Link>
        </div>
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 border-t border-black/15 pt-5 text-xs font-medium text-zinc-600">
        <span className="flex items-center gap-2">
          <Compass className="h-4 w-4" />
          Discover something new
        </span>
        <span>Meet through shared interests</span>
        <span>Take your campus story with you</span>
      </div>
    </section>
  );
}
