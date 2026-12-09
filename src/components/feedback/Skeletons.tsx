'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * Content-shaped loading placeholders for in-app pages. Each mirrors the
 * layout of the real component so the page does not jump when data lands.
 */

export function EventCardSkeleton() {
  return (
    <div className="app-card flex flex-col overflow-hidden">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-12" />
        </div>
        <div className="space-y-2 pt-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-44" />
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-app-border pt-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
      aria-busy="true"
      aria-label="Loading events"
    >
      {Array.from({ length: count }, (_, i) => (
        <EventCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ClubCardSkeleton() {
  return (
    <div className="app-card flex flex-col overflow-hidden">
      <Skeleton className="h-32 w-full rounded-none sm:h-36" />
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-4/5" />
        <Skeleton className="h-5 w-14" />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-10 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ClubGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading clubs"
    >
      {Array.from({ length: count }, (_, i) => (
        <ClubCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** A single row with avatar, two lines of text and a trailing value. */
export function ListRowSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-3 px-4 py-3.5', className)}>
      <Skeleton className="h-5 w-5" />
      <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-40 max-w-[60%]" />
        <Skeleton className="h-3 w-56 max-w-[80%]" />
      </div>
      <Skeleton className="h-5 w-12" />
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading rankings">
      <div className="mb-8 grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="app-card flex flex-col items-center gap-3 p-5">
            <Skeleton className="h-14 w-14 rounded-full" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-14" />
          </div>
        ))}
      </div>
      <div className="app-card divide-y divide-app-border overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <ListRowSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function MemberCardSkeleton() {
  return (
    <div className="app-card flex items-center gap-4 p-5">
      <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function MemberGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-busy="true"
      aria-label="Loading people"
    >
      {Array.from({ length: count }, (_, i) => (
        <MemberCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** Profile/dashboard page: header, cover card, and two content sections. */
export function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl" aria-busy="true" aria-label="Loading profile">
      <div className="mb-8 space-y-3 border-b border-app-border pb-6">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="app-card mb-6 space-y-4 p-5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-2 w-full rounded-full" />
        <div className="flex gap-3">
          <Skeleton className="h-16 w-20 rounded-lg" />
          <Skeleton className="h-16 w-20 rounded-lg" />
        </div>
      </div>
      <div className="app-card overflow-hidden">
        <Skeleton className="h-36 w-full rounded-none" />
        <div className="space-y-4 p-6">
          <Skeleton className="-mt-16 h-24 w-24 rounded-full ring-4 ring-app-surface" />
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-full max-w-lg" />
          <Skeleton className="h-4 w-2/3 max-w-md" />
          <div className="flex flex-wrap gap-2 pt-2">
            {[20, 24, 16, 28].map((w, i) => (
              <Skeleton key={i} className="h-7" style={{ width: `${w * 4}px` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Single post view. */
export function PostDetailSkeleton() {
  return (
    <div className="app-card overflow-hidden" aria-busy="true" aria-label="Loading post">
      <div className="flex items-center gap-3 border-b border-app-border p-5 sm:p-6">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>
      <div className="space-y-3 p-5 sm:p-6">
        <Skeleton className="h-7 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="mt-4 aspect-video w-full rounded-lg" />
      </div>
    </div>
  );
}

/** Ticket preview card. */
export function TicketSkeleton() {
  return (
    <div className="mx-auto w-full max-w-sm space-y-4 rounded-2xl border border-app-border bg-app-raised/40 p-5" aria-busy="true" aria-label="Loading ticket">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-5 w-40" />
        </div>
      </div>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-7 w-1/2" />
      <Skeleton className="h-4 w-36" />
      <div className="flex items-center gap-3 border-t border-dashed border-app-border pt-4">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-36" />
        </div>
        <Skeleton className="h-12 w-12" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-16 rounded-lg" />
        <Skeleton className="h-16 rounded-lg" />
      </div>
    </div>
  );
}

/** Club page: logo + title header, about card with action column, tabs. */
export function ClubDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading club">
      <Skeleton className="h-4 w-48" />
      <div className="mt-6 flex flex-col gap-5 border-b border-app-border pb-6 sm:flex-row sm:items-center">
        <Skeleton className="h-20 w-20 rounded-xl md:h-24 md:w-24" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-4 w-64 max-w-full" />
          <Skeleton className="h-9 w-80 max-w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-6 w-16" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-6 pt-6 lg:flex-row">
        <div className="app-card flex-1 space-y-3 p-5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        <div className="space-y-3 lg:w-[340px]">
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-10 rounded-lg" />
            <Skeleton className="h-10 rounded-lg" />
          </div>
        </div>
      </div>
      <Skeleton className="mt-8 h-10 w-full max-w-lg rounded-lg" />
    </div>
  );
}
