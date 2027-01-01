/** Rules for the club admin page that don't need React. */

type AdminMember = { id: string; name?: string | null; email?: string | null };

/**
 * The server hides emails from people who don't run the club, so a member can
 * arrive without one.
 */
export const memberLabel = (member: AdminMember): string =>
  member.email || member.name || 'ZynvoSocial user';

/** Members whose name or email contains the query, sorted by what is shown. */
export function filterMembers<T extends AdminMember>(members: readonly T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  return members
    .filter((m) => !q || `${m.name ?? ''} ${m.email ?? ''}`.toLowerCase().includes(q))
    .sort((a, b) => memberLabel(a).localeCompare(memberLabel(b)));
}

/** Soonest first. The server returns a club's events in no particular order. */
export function soonestFirst<T extends { startDate?: string | null }>(events: readonly T[]): T[] {
  const time = (event: T) => {
    const ms = event.startDate ? new Date(event.startDate).getTime() : NaN;
    return Number.isNaN(ms) ? Number.MAX_SAFE_INTEGER : ms;
  };
  return [...events].sort((a, b) => time(a) - time(b));
}
