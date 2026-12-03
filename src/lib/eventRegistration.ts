export type EventDateValue = string | Date | null | undefined;
export type EventRegistrationState =
  | 'open'
  | 'cancelled'
  | 'ended'
  | 'closed'
  | 'not-open'
  | 'unknown';
export interface EventRegistrationDates {
  startDate?: EventDateValue;
  endDate?: EventDateValue;
  applicationStartDate?: EventDateValue;
  applicationEndDate?: EventDateValue;
  applicationStatus?: string | null;
}

// Date-only fields represent whole local calendar days. Explicit timestamps retain
// their exact cutoff; neither form gets an extra day of grace.
function boundary(value: EventDateValue, endOfDay: boolean): number | null {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const [year, month, day] = value.trim().split('-').map(Number);
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    )
      return null;
    if (endOfDay) date.setHours(23, 59, 59, 999);
    return date.getTime();
  }
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
}

export function getEventRegistrationState(
  event: EventRegistrationDates,
  now = Date.now()
): EventRegistrationState {
  if (event.applicationStatus?.trim().toLowerCase() === 'cancelled') return 'cancelled';
  const end = boundary(event.endDate, true);
  if (end !== null && now > end) return 'ended';
  const status = event.applicationStatus?.trim().toLowerCase();
  if (status && status !== 'open') return 'closed';
  const deadline = boundary(event.applicationEndDate, true);
  if (deadline !== null && now > deadline) return 'closed';
  const opens = boundary(event.applicationStartDate, false);
  if (opens !== null && now < opens) return 'not-open';
  if (end !== null || deadline !== null || opens !== null || status === 'open')
    return 'open';
  return 'unknown';
}

export function eventRegistrationLabel(state: EventRegistrationState): string {
  switch (state) {
    case 'cancelled':
      return 'Event cancelled';
    case 'ended':
      return 'Event ended';
    case 'closed':
      return 'Registration closed';
    case 'not-open':
      return 'Registration opens soon';
    case 'open':
      return 'Registration open';
    default:
      return 'View event details';
  }
}

export type EventPhase = 'upcoming' | 'active' | 'past' | 'unknown';

/** Event progress is separate from whether registrations are open. */
export function getEventPhase(
  event: EventRegistrationDates,
  now = Date.now()
): EventPhase {
  const end = boundary(event.endDate, true);
  const start = boundary(event.startDate, false);
  if (end !== null && now > end) return 'past';
  if (start !== null && now < start) return 'upcoming';
  if (start !== null && end !== null) return 'active';
  return 'unknown';
}
