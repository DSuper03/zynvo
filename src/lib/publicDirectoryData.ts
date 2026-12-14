import { isScheduledEvent } from './scheduledPublish';
export type PublicEvent = {
  id: string;
  name: string;
  description: string;
  clubName: string;
  clubId: string;
  college: string;
  venue: string;
  mode: string;
  startDate?: string;
  endDate?: string;
  applicationEndDate?: string;
  cancelled: boolean;
  poster?: string;
  updatedAt?: string;
  createdAt?: string;
  isPaid?: boolean;
  price?: number;
};
export type PublicClub = {
  id: string;
  name: string;
  description: string;
  college: string;
  category: string;
  image?: string;
  updatedAt?: string;
};
const text = (value: unknown) =>
  typeof value === 'string' ? value.trim() : '';
const id = (value: unknown) =>
  /^[a-zA-Z0-9_-]{1,120}$/.test(text(value)) ? text(value) : '';
const image = (value: unknown) =>
  /^https:\/\//i.test(text(value)) ? text(value) : undefined;
const date = (value: unknown) => {
  const raw = text(value);
  return raw && Number.isFinite(Date.parse(raw)) ? raw : undefined;
};
export function publicEvent(value: any): PublicEvent | null {
  if (
    !value ||
    !id(value.id) ||
    !text(value.EventName) ||
    value.coreTeamOnly === true ||
    value.published === false ||
    isScheduledEvent(value.publishAt) ||
    value.visibility === 'private'
  )
    return null;
  return {
    id: id(value.id),
    name: text(value.EventName),
    description: text(value.description),
    clubName: text(value.clubName),
    clubId: id(value.clubId),
    college: text(value.university),
    venue: text(value.Venue),
    mode: text(value.EventMode),
    startDate: date(value.startDate),
    endDate: date(value.endDate),
    applicationEndDate: date(value.applicationEndDate),
    cancelled: value.applicationStatus === 'cancelled',
    poster: image(value.posterUrl),
    updatedAt: date(value.updatedAt),
    createdAt: date(value.createdAt),
    isPaid: value.isPaid === true || value.isPaidEvent === true,
    price:
      Number(value.paymentAmount) > 0 ? Number(value.paymentAmount) : undefined,
  };
}
export function publicClub(value: any): PublicClub | null {
  if (
    !value ||
    !id(value.id) ||
    !text(value.name) ||
    value.published === false ||
    isScheduledEvent(value.publishAt) ||
    value.visibility === 'private'
  )
    return null;
  return {
    id: id(value.id),
    name: text(value.name),
    description: text(value.description),
    college: text(value.collegeName),
    category: text(value.type),
    image: image(value.profilePicUrl),
    updatedAt: date(value.updatedAt),
  };
}
export function directorySitemap(events: PublicEvent[], clubs: PublicClub[]) {
  const unique = new Map<
    string,
    {
      url: string;
      lastModified?: string;
      changeFrequency: 'weekly';
      priority: number;
    }
  >();
  for (const [kind, records] of [
    ['events', events],
    ['clubs', clubs],
  ] as const) {
    for (const record of records) {
      const url =
        'https://www.zynvosocial.com/' + kind + '/' + encodeURIComponent(record.id);
      unique.set(url, {
        url,
        ...(record.updatedAt ? { lastModified: record.updatedAt } : {}),
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }
  }
  return [...unique.values()];
}
