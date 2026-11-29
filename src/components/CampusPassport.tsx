'use client';

import { Check, ArrowUpRight } from 'lucide-react';

export default function CampusPassport({
  name,
  college,
  bio,
  hasAvatar,
  hasInterests,
  clubs,
  events,
  onEdit,
}: {
  name: string | null;
  college?: string | null;
  bio?: string | null;
  hasAvatar: boolean;
  hasInterests: boolean;
  clubs: number;
  events: number;
  onEdit: () => void;
}) {
  const fields = [
    Boolean(name?.trim()),
    Boolean(college?.trim()),
    Boolean(bio?.trim()),
    hasAvatar,
    hasInterests,
  ];
  const completed = fields.filter(Boolean).length;
  return (
    <section
      aria-labelledby="campus-passport-heading"
      className="mb-7 overflow-hidden rounded-2xl border border-zinc-700 bg-[#111113]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-zinc-700 px-5 py-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-yellow-300">
            Zynvo / Campus passport
          </p>
          <h2
            id="campus-passport-heading"
            className="mt-1 text-lg font-semibold text-white"
          >
            Your story is taking shape.
          </h2>
        </div>
        <span className="rounded-lg border border-yellow-400/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-yellow-200">
          {completed === 5 ? 'Profile complete' : 'Make it yours'}
        </span>
      </div>
      <div className="grid gap-6 p-5 sm:grid-cols-[1fr_auto]">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="text-zinc-400">Profile details</span>
            <span className="tabular-nums text-zinc-200">
              {completed} of 5 added
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Profile completeness"
            aria-valuemin={0}
            aria-valuemax={5}
            aria-valuenow={completed}
            className="h-1.5 overflow-hidden rounded-full bg-zinc-800"
          >
            <div
              className="h-full rounded-full bg-yellow-400"
              style={{ width: `${completed * 20}%` }}
            />
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg text-xs font-medium text-yellow-300 hover:text-yellow-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
          >
            {completed === 5 ? 'Edit your profile' : 'Add your next detail'}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="flex gap-3">
          <div className="min-w-20 rounded-xl border border-zinc-700 px-4 py-3">
            <p className="text-xl font-semibold tabular-nums text-white">
              {clubs}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-zinc-400">
              Clubs
            </p>
          </div>
          <div className="min-w-20 rounded-xl border border-zinc-700 px-4 py-3">
            <p className="text-xl font-semibold tabular-nums text-white">
              {events}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-zinc-400">
              Events
            </p>
          </div>
        </div>
      </div>
      {completed === 5 && (
        <p className="flex items-center gap-2 border-t border-zinc-800 px-5 py-3 text-xs text-emerald-300">
          <Check className="h-3.5 w-3.5" />
          Name, college, bio, avatar, and interests added.
        </p>
      )}
    </section>
  );
}
