import axios from 'axios';

export interface RegistrationProfile {
  id: string;
  name: string | null;
  email: string;
  collegeName: string;
  profileAvatar: string | null;
  eventAttended: Array<{
    event: { id: string };
    uniquePassId?: string;
    checkedInAt?: string | null;
    approvalStatus?: string;
    paymentStatus?: string;
  }>;
}

/** Always request fresh registration data; no browser profile-summary cache. */
export function fetchRegistrationProfile(token: string, eventId?: string, signal?: AbortSignal) {
  if (!token) return Promise.reject(new Error('A session is required'));
  if (eventId !== undefined && !eventId.trim()) return Promise.reject(new Error('An event ID is required'));
  return axios.get<{ user: RegistrationProfile }>('/api/v1/user/getUser', {
    params: { view: 'registrations', ...(eventId === undefined ? {} : { eventId }) },
    headers: { authorization: `Bearer ${token}` },
    signal,
  });
}
