'use client';
import CampusPageHeader from '@/components/CampusPageHeader';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Trophy, RefreshCw } from 'lucide-react';
import { Stagger, StaggerItem } from '@/components/motion';
import { LeaderboardSkeleton } from '@/components/feedback';

type Period = 'week' | 'month' | 'all';
type Kind = 'clubs' | 'events';
interface Entry {
  id: string;
  name: string;
  college: string;
  clubName: string | null;
  image: string | null;
  registrations: number;
  uniqueStudents: number;
  eventsCount: number;
  rank: number;
}
interface Rankings {
  entries: Entry[];
  colleges: string[];
  totals: {
    registrations: number;
    uniqueStudents: number;
    eventsCount: number;
    rankedCount: number;
  };
  page: number;
  pageSize: number;
  generatedAt: string;
  start: string | null;
  end: string;
}

const periods: [Period, string][] = [
  ['all', 'All time'],
  ['month', 'This month'],
  ['week', 'This week'],
];
const number = (value: number) => value.toLocaleString('en-IN');

const placeLabel = ['1st', '2nd', '3rd'];

function Avatar({ entry, className }: { entry: Entry; className: string }) {
  return entry.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={entry.image}
      alt=""
      className={`${className} object-cover`}
      loading="lazy"
    />
  ) : (
    <div
      aria-hidden
      className={`${className} flex items-center justify-center bg-app-raised font-semibold text-zinc-200`}
    >
      {entry.name.trim().charAt(0).toUpperCase() || '?'}
    </div>
  );
}

function Podium({ entries, kind }: { entries: Entry[]; kind: Kind }) {
  return (
    <Stagger className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {entries.map((entry, index) => (
        <StaggerItem key={entry.id}>
          <Link
            href={`/${kind}/${entry.id}`}
            aria-label={`${placeLabel[index] ?? `#${entry.rank}`} place: ${entry.name}`}
            className={`app-card-interactive flex h-full items-center gap-4 p-4 sm:flex-col sm:items-start sm:p-5 ${
              index === 0 ? 'border-yellow-400/40 hover:border-yellow-400/60' : ''
            }`}
          >
            <span
              className={`inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-semibold tabular-nums ${
                index === 0
                  ? 'bg-yellow-400/15 text-yellow-300'
                  : 'bg-app-raised text-zinc-300'
              }`}
            >
              {index === 0 && <Trophy aria-hidden size={13} />}
              {placeLabel[index] ?? `#${entry.rank}`}
            </span>
            <Avatar entry={entry} className="h-11 w-11 shrink-0 rounded-full border border-app-border sm:h-14 sm:w-14" />
            <div className="min-w-0 flex-1 sm:w-full">
              <p className="truncate text-sm font-semibold text-zinc-100 sm:text-base">
                {entry.name}
              </p>
              <p className="truncate text-xs text-zinc-500">
                {kind === 'events' && entry.clubName ? entry.clubName : entry.college}
              </p>
            </div>
            <div className="shrink-0 text-right sm:mt-2 sm:text-left">
              <span className="block text-xl font-semibold tabular-nums text-zinc-50 sm:text-2xl">
                {number(entry.registrations)}
              </span>
              <span className="block text-[11px] text-zinc-500">registrations</span>
            </div>
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export default function LeaderboardPage() {
  const [kind, setKind] = useState<Kind>('clubs');
  const [period, setPeriod] = useState<Period>('all');
  const [page, setPage] = useState(1);
  const { data, isPending, isFetching, isError, refetch } = useQuery<Rankings>({
    queryKey: ['leaderboard', kind, period, page],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({
        kind,
        period,
        college: '',
        search: '',
        page: String(page),
      });
      const response = await fetch(`/api/v1/leaderboard?${params}`, { signal });
      if (!response.ok) throw new Error('Unable to load rankings');
      return response.json();
    },
    staleTime: 180_000,
    refetchInterval: 180_000,
    retry: 1,
  });
  const pages = data
    ? Math.max(1, Math.ceil(data.totals.rankedCount / data.pageSize))
    : 1;
  const podium = page === 1 ? (data?.entries.slice(0, 3) ?? []) : [];
  const rest = page === 1 ? (data?.entries.slice(3) ?? []) : (data?.entries ?? []);

  return (
    <div className="mx-auto max-w-4xl text-zinc-200">
      <CampusPageHeader eyebrow="Campus leaderboard" title={<>Campus standouts<span className="text-yellow-400">.</span></>} description={<>Top {kind}, ranked by eligible registrations.{period === 'all' ? ' Includes every past event.' : ''}</>} />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <div className="app-tabs" role="group" aria-label="Ranked category">
          {(['clubs', 'events'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => {
                setKind(value);
                setPage(1);
              }}
              className="app-tab"
            >
              {value === 'clubs' ? 'Clubs' : 'Events'}
            </button>
          ))}
        </div>
        <div className="app-tabs" role="group" aria-label="Ranking period">
          {periods.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => {
                setPeriod(value);
                setPage(1);
              }}
              className="app-tab"
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={isFetching}
          onClick={() => refetch()}
          aria-label="Refresh rankings"
          className="app-btn-secondary ml-auto h-10 w-10 px-0"
        >
          <RefreshCw
            size={16}
            aria-hidden
            className={isFetching ? 'animate-spin' : ''}
          />
        </button>
      </div>

      {isPending ? (
        <LeaderboardSkeleton />
      ) : isError ? (
        <div
          role="alert"
          className="app-card border-red-900/60 p-8 text-center"
        >
          <p>We couldn’t load the leaderboard. Please try again.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="app-btn-primary mt-4"
          >
            Try again
          </button>
        </div>
      ) : (
        data &&
        (data.entries.length === 0 ? (
          <div className="app-card p-10 text-center">
            <h2 className="text-lg font-semibold text-white">No rankings yet</h2>
            <p className="mt-2 text-sm text-zinc-400">
              No eligible registrations in this period. Try “All time”.
            </p>
          </div>
        ) : (
          <>
            {podium.length > 0 && <Podium entries={podium} kind={kind} />}

            {rest.length > 0 && (
              <ol className="app-card divide-y divide-app-border overflow-hidden">
                {rest.map((entry) => (
                  <li key={entry.id}>
                    <Link
                      href={`/${kind}/${entry.id}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-app-raised"
                    >
                      <span className="w-8 shrink-0 text-center text-sm font-medium tabular-nums text-zinc-500">
                        {entry.rank}
                      </span>
                      <Avatar entry={entry} className="h-9 w-9 shrink-0 rounded-full" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white">
                          {entry.name}
                        </span>
                        <span className="block truncate text-xs text-zinc-500">
                          {kind === 'events' && entry.clubName
                            ? `${entry.clubName} · ${entry.college}`
                            : entry.college}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-sm font-semibold tabular-nums text-zinc-100">
                          {number(entry.registrations)}
                        </span>
                        <span className="block text-[11px] text-zinc-500">
                          registrations
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}

            {pages > 1 && (
              <nav
                aria-label="Ranking pages"
                className="mt-5 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="app-btn-secondary"
                >
                  Previous
                </button>
                <span className="text-sm">
                  Page {page} of {pages}
                </span>
                <button
                  type="button"
                  disabled={page >= pages}
                  onClick={() => setPage(page + 1)}
                  className="app-btn-secondary"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        ))
      )}

      <p className="mt-8 text-xs leading-6 text-zinc-500">
        Counts approved registrations (paid ones once verified by the organiser),
        one per student per event. Weeks start Monday and months on the 1st, India
        time. These are registrations, not verified attendance.
      </p>
    </div>
  );
}
