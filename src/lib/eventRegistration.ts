import { eventTime } from './eventTime';

﻿export type EventDateValue = string | Date | null | undefined;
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

export function getEventRegistrationState(
  event: EventRegistrationDates,
  now = Date.now()
): EventRegistrationState {
  if (event.applicationStatus?.trim().toLowerCase() === 'cancelled') return 'cancelled';
  const end = eventTime(event.endDate, 'end');
  if (end !== null && now >= end) return 'ended';
  const start = eventTime(event.startDate, 'start');
  if (start !== null && now >= start) return 'closed';
  const status = event.applicationStatus?.trim().toLowerCase();
  if (status && status !== 'open') return 'closed';
  const deadline = eventTime(event.applicationEndDate, 'end');
  if (deadline !== null && now >= deadline) return 'closed';
  const opens = eventTime(event.applicationStartDate, 'start');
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
  const end = eventTime(event.endDate, 'end');
  const start = eventTime(event.startDate, 'start');
  if (end !== null && now >= end) return 'past';
  if (start !== null && now < start) return 'upcoming';
  if (start !== null && end !== null) return 'active';
  return 'unknown';
}
