'use client';

import { useState } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { eventShareUrl } from '@/lib/eventLinks';
import type { PersonalReferral } from '@/lib/eventReferrals';

const endpoint = (eventId: string) => `/api/v1/events/referrals/${encodeURIComponent(eventId)}/me`;
function referralKey(eventId: string, token: string | null) {
  let viewer: string | undefined;
  try {
    if (token) viewer = jwtDecode<{ id?: string }>(token).id;
  } catch {
    // The authenticated endpoint remains responsible for validating tokens.
  }
  return ['event-personal-referral', eventId, viewer] as const;
}

export function usePersonalReferral(eventId: string, token: string | null, ready: boolean) {
  const key = referralKey(eventId, token);
  return useQuery({
    queryKey: key,
    enabled: ready && Boolean(key[2]),
    retry: false,
    staleTime: 0,
    queryFn: async ({ signal }) => (await axios.get<PersonalReferral>(endpoint(eventId), {
      signal, headers: { authorization: `Bearer ${token}` },
    })).data,
  });
}

export function EventReferralPanel({ eventId, title, token, referral }: {
  eventId: string; title: string; token: string; referral: PersonalReferral;
}) {
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);
  const generate = useMutation({
    retry: false,
    mutationFn: async () => (await axios.post<{ code: string }>(endpoint(eventId), {}, {
      headers: { authorization: `Bearer ${token}` },
    })).data,
    onSuccess: ({ code }) => {
      queryClient.setQueryData<PersonalReferral>(referralKey(eventId, token), current => current && { ...current, code });
    },
    onError: () => toast.error('Could not create your invite link. Please try again.'),
  });

  const url = referral.canShare && referral.code ? `${eventShareUrl(eventId)}?ref=${referral.code}` : '';
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Invite link copied');
    } catch {
      toast.error('Select the invite link to copy it manually.');
    }
  }
  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, url });
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) await copy();
    }
  }

  return (
    <section id="event-referrals" tabIndex={-1} aria-label="Event referrals" className="app-card max-w-2xl space-y-3 p-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
        <Share2 className="h-4 w-4 text-yellow-300" aria-hidden /> Invite friends
      </h2>
      <p className="text-sm text-zinc-300">
        {referral.canShare
          ? 'Share your personal link to get credit when friends register for this event.'
          : 'Here’s how many friends registered through your link.'}
      </p>
      <p className="text-xs text-zinc-400">
        {referral.counts.approved} confirmed · {referral.counts.pending} awaiting confirmation · {referral.counts.checkedIn} checked in
      </p>
      {url ? (
        <div className="flex flex-wrap items-center gap-2">
          <input
            aria-label="Your personal invite link" readOnly value={url}
            onFocus={event => event.currentTarget.select()}
            className="w-full rounded-lg border border-app-border bg-app-bg px-3 py-2 text-xs text-zinc-200"
          />
          <Button type="button" size="sm" onClick={() => void share()}>Share invite</Button>
          <Button type="button" size="sm" variant="outline" onClick={() => void copy()}>
            {copied ? 'Copied' : 'Copy link'}
          </Button>
        </div>
      ) : referral.canShare ? (
        <Button type="button" size="sm" disabled={generate.isPending} onClick={() => generate.mutate()}>
          {generate.isPending ? 'Creating link…' : 'Get my invite link'}
        </Button>
      ) : null}
    </section>
  );
}
