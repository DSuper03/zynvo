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
      className="app-card mb-6 overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-app-border px-5 py-4">
        <div>
          <p className="text-xs font-medium text-zinc-500">
            Campus passport
          </p>
          <h2
            id="campus-passport-heading"
            className="mt-0.5 text-base font-semibold text-zinc-100"
          >
            Your story is taking shape.
          </h2>
        </div>
        <span className={`rounded-md px-2 py-1 text-xs font-medium ${completed === 5 ? 'bg-emerald-500/10 text-emerald-300' : 'bg-yellow-400/10 text-yellow-300'}`}>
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
          <div className="min-w-20 rounded-lg border border-app-border bg-app-bg/60 px-4 py-3">
            <p className="text-xl font-semibold tabular-nums text-white">
              {clubs}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Clubs
            </p>
          </div>
          <div className="min-w-20 rounded-lg border border-app-border bg-app-bg/60 px-4 py-3">
            <p className="text-xl font-semibold tabular-nums text-white">
              {events}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Events
            </p>
          </div>
        </div>
      </div>
      {completed === 5 && (
        <p className="flex items-center gap-2 border-t border-app-border px-5 py-3 text-xs text-zinc-400">
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          Name, college, bio, avatar, and interests added.
        </p>
      )}
    </section>
  );
}
