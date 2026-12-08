/**
 * Schedule API helpers — all requests go through the same-origin proxy (/api/v1/events/schedule/*).
 */
import {
  DEFAULT_SCHEDULE_DAYS,
  type ScheduleDay,
  type ScheduleListResponse,
  type ScheduleSession,
} from '@/types/schedule';
import { normalizeSchedule, parseSessionFromResponse } from '@/lib/schedule-normalize';
import { logger } from '@/lib/logger';
import { backendAuthHeaders } from '@/lib/client-backend-auth';

const API_BASE = '/api';

export const scheduleEndpoints = {
  list: (eventId: string) => `${API_BASE}/v1/events/schedule/${eventId}`,
  addSession: (eventId: string) =>
    `${API_BASE}/v1/events/schedule/${eventId}/session`,
  deleteSession: (eventId: string, sessionId: string) =>
    `${API_BASE}/v1/events/schedule/${eventId}/session/${sessionId}`,
} as const;

export type SendScheduleSessionInput = {
  eventId: string;
  day: number;
  time: string;
  title: string;
  description?: string;
  location: string;
  speakers?: string[];
};

export async function sendScheduleSession(
  input: SendScheduleSessionInput
): Promise<ScheduleSession> {
  const { eventId, day, time, title, description, location, speakers } = input;
  const url = scheduleEndpoints.addSession(eventId);

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...backendAuthHeaders() },
    body: JSON.stringify({
      day,
      time,
      title,
      description: description ?? '',
      location,
      speakers: speakers ?? [],
    }),
  });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `Failed to add session (${res.status})`);
  }

  const data: unknown = await res.json();
  const parsed = parseSessionFromResponse(data);
  if (parsed) return parsed;

  return {
    id: crypto.randomUUID(),
    time,
    title,
    description: description ?? '',
    location,
    speakers: speakers ?? [],
  };
}

export async function fetchEventSchedule(eventId: string): Promise<ScheduleDay[]> {
  const url = scheduleEndpoints.list(eventId);

  try {
    const res = await fetch(url, { headers: backendAuthHeaders(), cache: 'no-store' });

    if (!res.ok) {
      logger.error(`Schedule GET failed (${res.status}) ${url}`);
      return DEFAULT_SCHEDULE_DAYS;
    }

    const data = (await res.json()) as ScheduleListResponse;
    const days = normalizeSchedule(data?.response);
    if (!days.some((day) => day.day === 1)) days.unshift(DEFAULT_SCHEDULE_DAYS[0]);
    return days;
  } catch (error) {
    logger.error(`Schedule GET failed ${url}`, error);
    return DEFAULT_SCHEDULE_DAYS;
  }
}

export async function deleteScheduleSession(
  eventId: string,
  sessionId: string
): Promise<void> {
  const url = scheduleEndpoints.deleteSession(eventId, sessionId);

  const res = await fetch(url, { method: 'DELETE', headers: backendAuthHeaders() });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `Failed to delete session (${res.status})`);
  }
}
