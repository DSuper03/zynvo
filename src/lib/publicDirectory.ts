import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import {
  publicEvent,
  publicClub,
  type PublicEvent,
  type PublicClub,
} from './publicDirectoryData';

const base = () => {
  const value = process.env.BACKEND_BASE_URL;
  if (!value)
    throw new Error('BACKEND_BASE_URL is required for public content');
  return value.replace(/\/$/, '');
};
async function json(path: string, revalidate = 3600) {
  const response = await fetch(base() + path, {
    next: { revalidate },
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 404) return null;
  if (!response.ok)
    throw new Error('Public directory is temporarily unavailable');
  return response.json();
}
async function collect<T>(
  path: string,
  key: string,
  normalize: (value: unknown) => T | null
): Promise<T[]> {
  const first = await json(path + '?page=1&limit=100');
  if (
    !first ||
    !Array.isArray(first[key]) ||
    !Number.isInteger(first.totalPages) ||
    first.totalPages < 0 ||
    first.totalPages > 100
  )
    throw new Error('Invalid public directory response');
  const pages = [first];
  // Bound concurrency so sitemap regeneration does not burst the backend.
  for (let page = 2; page <= first.totalPages; page += 3) {
    const batch = await Promise.all(
      Array.from(
        { length: Math.min(3, first.totalPages - page + 1) },
        (_, offset) => json(path + '?page=' + (page + offset) + '&limit=100')
      )
    );
    if (batch.some((value) => !value || !Array.isArray(value[key])))
      throw new Error('Incomplete public directory response');
    pages.push(...batch);
  }
  return pages
    .flatMap((page) => page[key])
    .map(normalize)
    .filter((value): value is T => value !== null);
}
// A failed refresh throws, allowing Next to retain the previous successful ISR data.
export const getPublicDirectory = unstable_cache(
  async () => {
    const [events, clubs] = await Promise.all([
      collect<PublicEvent>('/api/v1/events/all', 'response', publicEvent),
      collect<PublicClub>('/api/v1/clubs/public', 'clubs', publicClub),
    ]);
    return { events, clubs };
  },
  ['public-directory-v1'],
  { revalidate: 3600 }
);

export const getEventAccess = cache(async (id: string) => {
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(id)) return { found: false, event: null };
  const data = await json('/api/v1/events/event/' + encodeURIComponent(id), 300);
  return {
    found: Boolean(data?.response),
    event: data ? publicEvent(data.response) : null,
  };
});
export const getPublicClub = cache(async (id: string) => {
  const { clubs } = await getPublicDirectory();
  return clubs.find((club) => club.id === id) ?? null;
});

export const getPublicEvent = cache(
  async (id: string) => (await getEventAccess(id)).event
);
