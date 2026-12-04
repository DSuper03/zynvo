'use client';

import axios from 'axios';
import { Bell, BellRing, Clock } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { eventTime } from '@/lib/eventTime';
import { getSafeErrorMessage } from '@/lib/safe-error';
import { track } from '@/lib/analytics';

type ReminderStatus = { available: boolean; subscribed: boolean; count: number };

const opensFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const opensTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
});

/** "12 days", "5 hours", "under a minute" until registration opens. */
export function timeUntil(target: number, now: number): string {
  const minutes = Math.ceil((target - now) / 60_000);
  if (minutes <= 1) return 'under a minute';
  if (minutes < 60) return `${minutes} minutes`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  const days = Math.floor(hours / 24);
  return `${days} days`;
}

export function formatRegistrationOpens(value?: string | null): string | null {
  const opens = eventTime(value, 'start');
  if (opens === null) return null;
  const hasClock = /[T ]\d{2}:\d{2}/.test(value ?? '');
  const day = opensFormatter.format(opens);
  return hasClock ? `${day}, ${opensTimeFormatter.format(opens)}` : day;
}

export default function RegistrationOpensSoon({
  eventId,
  applicationStartDate,
  token,
  now,
  onSignIn,
}: {
  eventId: string;
  applicationStartDate?: string | null;
  token: string | null;
  now: number;
  onSignIn: () => void;
}) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const queryKey = ['event-registration-reminder', eventId, Boolean(token)];
  const { data } = useQuery({
    queryKey,
    queryFn: async () => {
      const res = await axios.get<ReminderStatus>(
        `/api/v1/events/event/${eventId}/reminder`,
        token ? { headers: { authorization: `Bearer ${token}` } } : undefined
      );
      return res.data;
    },
    staleTime: 60_000,
  });

  const opens = eventTime(applicationStartDate, 'start');
  const label = formatRegistrationOpens(applicationStartDate);
  const subscribed = Boolean(data?.subscribed);
  const count = data?.count ?? 0;

  const toggle = async () => {
    if (!token) {
      onSignIn();
      return;
    }
    setSaving(true);
    try {
      const url = `/api/v1/events/event/${eventId}/reminder`;
      const headers = { authorization: `Bearer ${token}` };
      const res = subscribed
        ? await axios.delete<ReminderStatus>(url, { headers })
        : await axios.post<ReminderStatus>(url, {}, { headers });
      queryClient.setQueryData<ReminderStatus>(queryKey, {
        available: true,
        subscribed: res.data.subscribed,
        count: res.data.count,
      });
      track(res.data.subscribed ? 'registration_reminder_set' : 'registration_reminder_removed', {
        event_id: eventId,
      });
      toast.success(
        res.data.subscribed
          ? "We'll let you know as soon as registration opens"
          : 'Reminder removed'
      );
    } catch (error) {
      toast.error(getSafeErrorMessage(error, 'Could not update your reminder'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full rounded-xl border border-yellow-500/25 bg-yellow-500/5 p-4 sm:w-auto sm:min-w-[20rem]">
      <div className="flex items-start gap-3">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-yellow-400" />
        <div className="min-w-0">
          <p className="font-semibold text-yellow-200">
            {label ? `Registration opens ${label}` : 'Registration opens soon'}
          </p>
          {opens !== null && opens > now && (
            <p className="text-sm text-gray-300">
              In {timeUntil(opens, now)}
            </p>
          )}
        </div>
      </div>
      <Button
        onClick={() => void toggle()}
        disabled={saving}
        className={`mt-3 min-h-11 w-full rounded-lg px-5 py-2.5 font-medium ${
          subscribed
            ? 'border border-yellow-500/40 bg-transparent text-yellow-200 hover:bg-yellow-500/10'
            : 'bg-amber-900 text-yellow-200 hover:bg-amber-950'
        }`}
      >
        {subscribed ? (
          <BellRing className="mr-2 h-4 w-4" />
        ) : (
          <Bell className="mr-2 h-4 w-4" />
        )}
        {saving
          ? 'Saving...'
          : subscribed
            ? "You'll be notified · Undo"
            : token
              ? 'Notify me when it opens'
              : 'Sign in to get notified'}
      </Button>
      {count > 0 && (
        <p className="mt-2 text-center text-xs text-gray-400">
          {count} {count === 1 ? 'person is' : 'people are'} waiting
        </p>
      )}
    </div>
  );
}
