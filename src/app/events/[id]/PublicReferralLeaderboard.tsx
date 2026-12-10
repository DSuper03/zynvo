'use client';

import { useQuery } from '@tanstack/react-query';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type Leader = { name: string | null; avatarUrl: string | null; confirmed: number };
type Leaderboard = { enabled: boolean; leaders: Leader[] };

export const publicReferralKey = (eventId: string) => ['event-referral-leaderboard', eventId] as const;

function safeAvatar(url: string | null) {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}

export default function PublicReferralLeaderboard({ eventId }: { eventId: string }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: publicReferralKey(eventId),
    queryFn: async ({ signal }): Promise<Leaderboard> => {
      const response = await fetch(`/api/v1/events/referrals/${encodeURIComponent(eventId)}/leaderboard`, { signal });
      if (!response.ok) throw new Error('Could not load referral leaderboard');
      return response.json();
    },
    staleTime: 0,
    retry: false,
  });

  return (
    <section className="app-card p-4 sm:p-5" aria-labelledby="public-referral-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="public-referral-title" className="font-semibold text-white">Referral leaderboard</h2>
        {data?.enabled && data.leaders.length > 0 && (
          <span className="text-xs text-zinc-400">Confirmed referrals</span>
        )}
      </div>
      {isPending ? (
        <p role="status" className="mt-3 text-sm text-zinc-400">Loading referrals…</p>
      ) : isError ? (
        <p role="status" className="mt-3 text-sm text-zinc-300">
          Could not load the leaderboard.{' '}
          <button type="button" className="font-semibold text-yellow-300 underline" onClick={() => void refetch()}>Try again</button>
        </p>
      ) : !data.enabled ? (
        <p className="mt-3 text-sm text-zinc-400">Referrals are off for this event.</p>
      ) : !data.leaders.length ? (
        <p className="mt-3 text-sm text-zinc-400">No confirmed referrals yet.</p>
      ) : (
        <ol className="mt-3 divide-y divide-app-border">
          {data.leaders.map((leader, index) => {
            const name = leader.name?.trim() || 'Zynvo member';
            const initials = name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
            return (
              <li key={index} className="flex items-center gap-3 px-1 py-3 text-sm">
                <span className="w-6 shrink-0 text-center text-zinc-400 tabular-nums">{index + 1}</span>
                <Avatar aria-hidden="true" className="h-9 w-9">
                  <AvatarImage src={safeAvatar(leader.avatarUrl)} alt="" referrerPolicy="no-referrer" className="object-cover" />
                  <AvatarFallback className="bg-app-raised text-xs text-zinc-300">{initials}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 break-words font-medium text-zinc-100">{name}</span>
                <span className="shrink-0 font-semibold text-yellow-300 tabular-nums">{leader.confirmed}</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
