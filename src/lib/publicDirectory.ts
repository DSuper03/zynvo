import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { getBackendBaseUrl } from './server/backend-origin';
import {
  publicEvent,
  publicClub,
  type PublicEvent,
  type PublicClub,
} from './publicDirectoryData';

type PublicDirectoryResponse = { [key: string]: unknown; totalPages?: number; response?: unknown };

async function json(path: string, revalidate = 3600): Promise<PublicDirectoryResponse | null> {
  const response = await fetch(getBackendBaseUrl() + path, {
    next: { revalidate },
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error('Public directory is temporarily unavailable');
  const value: unknown = await response.json();
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Invalid public directory response');
  return value as PublicDirectoryResponse;
}
async function collect<T>(
  path: string,
  key: string,
  normalize: (value: unknown) => T | null
): Promise<T[]> {
  const pageUrl = (page: number) =>
    path + '?page=' + page + '&limit=100' + (key === 'response' ? '&view=directory' : '');
  async function readPage(page: number) {
    const result = await json(pageUrl(page));
    const records = result?.[key];
    if (!Array.isArray(records)) throw new Error('Incomplete public directory response');
    return { records, totalPages: result?.totalPages };
  }
  const { records, totalPages } = await readPage(1);
  if (
    typeof totalPages !== 'number' ||
    !Number.isInteger(totalPages) ||
    totalPages < 0 ||
    totalPages > 100
  )
    throw new Error('Invalid public directory response');
  const pages = [records];
  // Bound concurrency so sitemap regeneration does not burst the backend.
  for (let page = 2; page <= totalPages; page += 3) {
    const batch = await Promise.all(
      Array.from(
        { length: Math.min(3, totalPages - page + 1) },
        (_, offset) => readPage(page + offset)
      )
    );
    pages.push(...batch.map(result => result.records));
  }
  return pages
    .flat()
    .map(normalize)
    .filter((value): value is T => value !== null);
}
// A failed refresh throws, allowing Next to retain the previous successful ISR data.
export const getPublicEvents = unstable_cache(
  () => collect<PublicEvent>('/api/v1/events/all', 'response', publicEvent),
  ['public-events-v2'],
  { revalidate: 3600 }
);
export const getPublicClubs = unstable_cache(
  () => collect<PublicClub>('/api/v1/clubs/public', 'clubs', publicClub),
  ['public-clubs-v2'],
  { revalidate: 3600 }
);
export async function getPublicDirectory() {
  const [events, clubs] = await Promise.all([getPublicEvents(), getPublicClubs()]);
  return { events, clubs };
}

export const getEventAccess = cache(async (id: string) => {
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(id)) return { found: false, event: null };
  const response = await fetch(getBackendBaseUrl() + '/api/v1/events/event/' + encodeURIComponent(id), {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 404) {
    // A draft or scheduled event is hidden until it goes live: its organisers
    // load it client-side with their token, everyone else sees the access gate.
    const body = (await response.json().catch(() => null)) as { scheduled?: boolean; draft?: boolean } | null;
    return { found: Boolean(body?.scheduled || body?.draft), event: null };
  }
  if (!response.ok) throw new Error('Public directory is temporarily unavailable');
  const data = (await response.json()) as PublicDirectoryResponse;
  return {
    found: Boolean(data?.response),
    event: data ? publicEvent(data.response) : null,
  };
});
export const getPublicClub = cache(async (id: string) => {
  const clubs = await getPublicClubs();
  return clubs.find((club) => club.id === id) ?? null;
});

export const getPublicEvent = cache(
  async (id: string) => (await getEventAccess(id)).event
);
