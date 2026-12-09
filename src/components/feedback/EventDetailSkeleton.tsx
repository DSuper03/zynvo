'use client';

import { Skeleton } from '@/components/ui/skeleton';

/**
 * Full-page loading shell for event detail — matches hero + content layout.
 */
export function EventDetailSkeleton() {
  return (
    <div className="w-full text-white">
      <div className="w-full">
        <Skeleton className="h-5 w-40 mb-6 rounded-md" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="aspect-[21/9] w-full rounded-xl" />
            <div className="space-y-3">
              <Skeleton className="h-9 w-4/5 max-w-xl rounded-md" />
              <Skeleton className="h-4 w-full max-w-2xl rounded-md" />
              <Skeleton className="h-4 w-3/4 max-w-xl rounded-md" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Skeleton className="h-11 w-36 rounded-lg" />
              <Skeleton className="h-11 w-40 rounded-lg" />
            </div>
            <div className="space-y-2 pt-4">
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-2/3 rounded-md" />
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
