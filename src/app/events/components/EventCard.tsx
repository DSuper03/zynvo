'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  MapPin,
  Share2,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { eventData } from '@/types/global-Interface';
import { Skeleton } from '@/components/ui/skeleton';
import { track } from '@/lib/analytics';
import { eventShareUrl } from '@/lib/eventLinks';
import { descriptionToPlainText } from '@/lib/richDescription';
import EventTagChips from '@/components/EventTagChips';
import { asWebp } from '@/lib/images';
import { getEventRegistrationState } from '@/lib/eventRegistration';
import { eventTime } from '@/lib/eventTime';
import { formatPublishAt, isScheduledEvent } from '@/lib/scheduledPublish';

const opensFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
});

interface EventCardProps {
  events?: eventData[] | null;
  isLoading?: boolean;
  error?: string | null;
  isUserAttendingEvent?: (event: eventData) => boolean;
  onTagClick?: (tag: string) => void;
  activeTag?: string;
}

function eventDate(value: string | Date | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default function EventCard({
  events = null,
  isLoading = true,
  error = null,
  isUserAttendingEvent,
  onTagClick,
  activeTag,
}: EventCardProps) {
  const share = async (event: eventData) => {
    const url = eventShareUrl(event.id);
    const canShare = typeof navigator.share === 'function';
    try {
      if (canShare) await navigator.share({ title: event.EventName, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success('Event link copied');
      }
      track('event_shared', {
        event_id: event.id,
        method: canShare ? 'native' : 'clipboard',
        source: 'event_card',
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      toast.error('Could not share this event. Try copying its page URL.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {isLoading ? (
        Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none bg-zinc-900" />
            <div className="space-y-4 p-5">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ))
      ) : error ? (
        <p
          role="alert"
          className="col-span-full py-10 text-center text-red-300"
        >
          {error}
        </p>
      ) : events?.length ? (
        events.map((event) => {
          const date = eventDate(event.startDate);
          const attending = isUserAttendingEvent?.(event);
          const opensAt =
            getEventRegistrationState(event) === 'not-open'
              ? eventTime(event.applicationStartDate, 'start')
              : null;
          const location =
            event.university || event.clubName || 'Location to be announced';
          return (
            <article
              key={event.id}
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113] transition-colors duration-150 hover:border-zinc-600 focus-within:border-yellow-400/60"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-900">
                <Link
                  href={`/events/${event.id}`}
                  className="block h-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-yellow-400"
                  aria-label={`View ${event.EventName}`}
                >
                  <Image
                    src={asWebp(event.posterUrl || '/zynvo-new-logo.png')}
                    alt={`${event.EventName} poster`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />
                </Link>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 to-transparent" />
                <div className="pointer-events-none absolute left-4 top-4 flex h-16 w-14 flex-col items-center justify-center rounded-xl bg-[#fff9e8] text-zinc-950 shadow-sm">
                  {date ? (
                    <>
                      <span className="text-[10px] font-bold uppercase tracking-widest">
                        {date.toLocaleDateString('en', { month: 'short' })}
                      </span>
                      <span className="text-2xl font-bold leading-none tabular-nums">
                        {date.getDate()}
                      </span>
                    </>
                  ) : (
                    <>
                      <CalendarDays className="h-5 w-5" />
                      <span className="mt-1 text-[9px] font-semibold">TBA</span>
                    </>
                  )}
                </div>
                <span className="pointer-events-none absolute bottom-4 left-4 rounded-md bg-black/75 px-2.5 py-1 text-xs font-medium text-white">
                  {event.isPaidEvent
                    ? `INR ${event.paymentAmount ?? 'ï¿½'}`
                    : 'Free entry'}
                </span>
                {isScheduledEvent(event.publishAt) ? (
                  <span className="pointer-events-none absolute right-4 top-4 rounded-md bg-sky-300 px-2.5 py-1 text-xs font-semibold text-black">
                    Scheduled · {formatPublishAt(event.publishAt!)}
                  </span>
                ) : opensAt !== null && (
                  <span className="pointer-events-none absolute right-4 top-4 rounded-md bg-yellow-400 px-2.5 py-1 text-xs font-semibold text-black">
                    Registration opens {opensFormatter.format(opensAt)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void share(event)}
                  aria-label={`Share ${event.EventName}`}
                  className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="mb-2 truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                  {event.clubName || 'Around campus'}
                </p>
                <h3 className="mb-2 text-xl font-semibold leading-tight tracking-tight text-zinc-100">
                  <Link
                    href={`/events/${event.id}`}
                    className="rounded-sm hover:text-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
                  >
                    {event.EventName}
                  </Link>
                </h3>
                <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                  {descriptionToPlainText(event.description || '') ||
                    'Discover what is happening on campus.'}
                </p>
                <EventTagChips
                  tags={event.tags}
                  max={3}
                  onTagClick={onTagClick}
                  activeTag={activeTag}
                  className="mb-4"
                />
                <div className="mt-auto space-y-2 text-xs text-zinc-400">
                  {eventDate(event.endDate) && (
                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                      Ends:{' '}
                      {eventDate(event.endDate)!.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{location}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    {event.attendeesCount ??
                      event._count?.attendees ??
                      event.attendees?.length ??
                      0}{' '}
                    attending
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-zinc-700 pt-4">
                  <span
                    className={`flex items-center gap-1 text-xs ${attending ? 'text-emerald-300' : 'text-zinc-500'}`}
                  >
                    {attending ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        You are attending
                      </>
                    ) : (
                      'Make a campus memory'
                    )}
                  </span>
                  <Link
                    href={`/events/${event.id}`}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-yellow-400 px-3 text-xs font-semibold text-black transition-colors hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400"
                  >
                    View event
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })
      ) : (
        <p className="col-span-full py-10 text-center text-zinc-400">
          No events found
        </p>
      )}
    </div>
  );
}
