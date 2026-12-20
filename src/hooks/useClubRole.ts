import axios from 'axios';

export interface ClubRole {
  /** Head (founder or added head) or core member of a club. */
  authorized: boolean;
  /**
   * founder: owns the club (only they can transfer ownership or delete it).
   * head: added club head, every other founder power.
   * core: core team member.
   */
  role: 'founder' | 'head' | 'core' | null;
  /** The club the user runs (when authorized). */
  clubId: string | null;
  clubName: string | null;
  msg: string;
}

interface IsClubAdminResponse {
  founder?: string | boolean;
  role?: 'founder' | 'head' | 'core';
  head?: boolean;
  clubId?: string;
  clubName?: string;
  msg?: string;
}

const NOT_ADMIN: ClubRole = {
  authorized: false,
  role: null,
  clubId: null,
  clubName: null,
  msg: 'Only club heads and core members can do this.',
};

const yes = (data: IsClubAdminResponse) => data.founder === 'true' || data.founder === true;

// One request per token (and club) per page load: several components ask the same question.
const cache = new Map<string, Promise<ClubRole>>();

function remember(key: string, load: () => Promise<ClubRole>): Promise<ClubRole> {
  let pending = cache.get(key);
  if (!pending) {
    pending = load().catch((err) => {
      // A 403 is the server's "no" and is kept; only forget network failures.
      if (!axios.isAxiosError(err) || !err.response) cache.delete(key);
      return NOT_ADMIN;
    });
    cache.set(key, pending);
  }
  return pending;
}

/** Any club the user runs (GET /isClubAdmin). Returns one club. */
const anyClubRole = (token: string) => remember(token, async () => {
  const { data } = await axios.get<IsClubAdminResponse>('/api/v1/user/isClubAdmin', {
    headers: { authorization: `Bearer ${token}` },
  });
  return yes(data) && data.clubId
    ? { authorized: true, role: data.role ?? 'founder', clubId: data.clubId, clubName: data.clubName ?? null, msg: 'ok' }
    : NOT_ADMIN;
});

/**
 * Is the signed-in user a club head or core member, and of which club?
 *
 * Without clubId: GET /api/v1/user/isClubAdmin answers for the first club the
 * user runs (used to pick the club for event creation).
 * With clubId: GET /api/v1/user/isClubAdmin/:clubId answers for that club, so
 * someone who heads two clubs is recognised on both.
 */
export async function checkClubRole(token?: string, clubId?: string): Promise<ClubRole> {
  if (!token) return { ...NOT_ADMIN, msg: 'Please sign in.' };
  if (!clubId) return anyClubRole(token);

  return remember(`${token}:${clubId}`, async () => {
    const { data } = await axios.get<IsClubAdminResponse>(`/api/v1/user/isClubAdmin/${encodeURIComponent(clubId)}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!yes(data)) return NOT_ADMIN;
    if (data.role) return { authorized: true, role: data.role, clubId, clubName: data.clubName ?? null, msg: 'ok' };
    // Older servers don't say which role: fall back to the any-club answer.
    const any = await anyClubRole(token);
    return any.authorized && any.clubId === clubId ? any : { ...NOT_ADMIN };
  });
}
