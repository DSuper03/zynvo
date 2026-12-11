import axios from 'axios';

export interface ProfileSummary {
  id: string;
  name: string | null;
  email: string;
  profileAvatar: string | null;
  collegeName: string;
  clubId: string | null;
  clubName: string | null;
  year: string | null;
  course: string | null;
  isVerified: boolean | null;
}

type Result = { data: { user: ProfileSummary }; status: number };
type Entry = { token: string; generation: number; expires: number; value?: Result; pending?: Promise<Result> };
const TTL_MS = 30_000;
let generation = 0;
let entry: Entry | undefined;

export function invalidateProfileSummary(): void {
  generation++;
  entry = undefined;
}

// Writes can change names, college or the legacy club pointer. Never retain
// a completed read that overlapped a successful mutation.
axios.interceptors.response.use((response) => {
  const method = response.config?.method?.toUpperCase() ?? 'GET';
  const url = response.config?.url ?? '';
  const profileWrite = /\/api\/(?:v1\/(?:user|clubs)|v2\/(?:user|admin))(?:\/|$)/.test(url);
  if (profileWrite && !['GET', 'HEAD', 'OPTIONS'].includes(method)) invalidateProfileSummary();
  return response;
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', invalidateProfileSummary);
  window.addEventListener('focus', invalidateProfileSummary);
}

/** Browser-only cache: coalesce component reads, isolate sessions, retry failures. */
export function fetchProfileSummary(token: string): Promise<Result> {
  if (!token) return Promise.reject(new Error('A session is required'));
  if (typeof window === 'undefined') return requestSummary(token);
  if (entry?.token === token && entry.generation === generation) {
    if (entry.pending) return entry.pending;
    if (entry.value && entry.expires > Date.now()) return Promise.resolve(entry.value);
  }
  const current: Entry = { token, generation, expires: 0 };
  entry = current;
  current.pending = requestSummary(token).then((result) => {
    if (entry === current && generation === current.generation) {
      current.value = result;
      current.expires = Date.now() + TTL_MS;
      current.pending = undefined;
    }
    return result;
  }, (error) => {
    if (entry === current) entry = undefined;
    throw error;
  });
  return current.pending;
}

async function requestSummary(token: string): Promise<Result> {
  const config = { timeout: 15_000, headers: { authorization: `Bearer ${token}` } };
  try {
    const response = await axios.get<{ user: ProfileSummary }>('/api/v1/user/getProfileSummary', config);
    return { data: response.data, status: response.status };
  } catch (error) {
    // Allows a staggered rollout: only a missing endpoint uses the old API.
    if (!axios.isAxiosError(error) || error.response?.status !== 404) throw error;
    const response = await axios.get<{ user: ProfileSummary }>('/api/v1/user/getUser', config);
    const user = response.data.user;
    // Keep only summary fields even when an older backend returned the full profile.
    return { status: response.status, data: { user: {
      id: user.id, name: user.name, email: user.email, profileAvatar: user.profileAvatar,
      collegeName: user.collegeName, clubId: user.clubId, clubName: user.clubName,
      year: user.year, course: user.course, isVerified: user.isVerified,
    } } };
  }
}
