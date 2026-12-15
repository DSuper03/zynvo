const IST_OFFSET_MS = 330 * 60_000;
const DAY_MS = 86_400_000;

export function indiaCalendarDate(now = Date.now()): string {
  return new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Calendar-only dates are in India time. An end boundary is exclusive. */
export function eventTime(value: string | Date | null | undefined, boundary: "start" | "end"): number | null {
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.getTime() : null;
  const text = value?.trim();
  if (!text) return null;
  const match = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:?\d{2})?)?$/i.exec(text);
  if (!match) return null;
  const [, date, clock, zone] = match;
  const midnight = Date.parse(date + "T00:00:00Z");
  if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0, 10) !== date) return null;
  if (!clock) return midnight - IST_OFFSET_MS + (boundary === "end" ? DAY_MS : 0);
  const parsed = Date.parse(date + "T" + clock + (zone ?? "+05:30"));
  return Number.isFinite(parsed) ? parsed : null;
}

const eventDateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export function formatEventDate(value: string | undefined): string {
  const date = eventTime(value, 'start');
  return date === null ? '' : eventDateFormatter.format(date);
}

// Keep rapid scan feedback near the event and for unrecognized dates.
export function ticketRefreshMs(startDate: string | undefined, now: number): number {
  const start = eventTime(startDate, 'start');
  return start !== null && start - now > 3_600_000 ? 60_000 : 15_000;
}
