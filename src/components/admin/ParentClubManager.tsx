'use client';

import axios from 'axios';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Network } from 'lucide-react';

type ClubCard = { id: string; name: string; profilePicUrl?: string | null };
type TeamResponse = { parentClub: ClubCard | null; subClubs: ClubCard[] };
type LinkRequests = {
  incoming: { id: string; createdAt: string; childClub: ClubCard; requestedBy: { name: string | null } | null }[];
  outgoing: { id: string; createdAt: string; parentClub: ClubCard } | null;
};

const errorMsg = (err: any, fallback: string): string => err?.response?.data?.msg ?? err?.response?.data?.message ?? fallback;

/**
 * Parent club and sub-clubs, e.g. Moksha listed under Eclectica. The link only
 * shows the connection on both club pages: neither club gets control over the
 * other. A head of the sub-club asks; a head of the parent approves.
 */
export default function ParentClubManager({
  clubId,
  clubName,
  collegeName,
  token,
}: {
  clubId: string;
  clubName: string;
  collegeName: string;
  token: string;
}) {
  const [team, setTeam] = useState<TeamResponse>({ parentClub: null, subClubs: [] });
  const [requests, setRequests] = useState<LinkRequests>({ incoming: [], outgoing: null });
  const [campusClubs, setCampusClubs] = useState<ClubCard[]>([]);
  const [choice, setChoice] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const auth = useMemo(() => ({ headers: { authorization: `Bearer ${token}` } }), [token]);

  const load = useCallback(async () => {
    try {
      const [teamRes, reqRes] = await Promise.all([
        axios.get<TeamResponse>(`/api/v1/clubs/${clubId}/team`),
        axios.get<LinkRequests>(`/api/v1/clubs/${clubId}/link-requests`, auth),
      ]);
      setTeam({ parentClub: teamRes.data.parentClub ?? null, subClubs: teamRes.data.subClubs ?? [] });
      setRequests({ incoming: reqRes.data.incoming ?? [], outgoing: reqRes.data.outgoing ?? null });
    } catch {
      // Older servers have no team endpoints yet: hide nothing, just show empty state.
    } finally {
      setLoading(false);
    }
  }, [clubId, auth]);

  useEffect(() => { void load(); }, [load]);

  // Clubs from the same college are the only possible parents.
  useEffect(() => {
    if (!collegeName) return;
    axios
      .get<{ clubs: ClubCard[] }>(`/api/v1/clubs/public`, { params: { collegeName, limit: 100 } })
      .then(({ data }) => setCampusClubs((data.clubs ?? []).filter((c) => c.id !== clubId)))
      .catch(() => setCampusClubs([]));
  }, [collegeName, clubId]);

  const run = async (key: string, action: () => Promise<void>) => {
    if (busy) return;
    setBusy(key);
    try { await action(); } finally { setBusy(null); }
  };

  const requestParent = () => run('request', async () => {
    try {
      const { data } = await axios.post<{ msg: string }>(`/api/v1/clubs/${clubId}/parent`, { parentClubId: choice }, auth);
      toast.success(data.msg);
      setChoice('');
      await load();
    } catch (err) {
      toast.error(errorMsg(err, 'Could not send the request'));
    }
  });

  const decide = (id: string, action: 'approve' | 'reject' | 'cancel') => run(`${action}:${id}`, async () => {
    try {
      const { data } = await axios.post<{ msg: string }>(`/api/v1/clubs/link-requests/${id}/${action}`, {}, auth);
      toast.success(data.msg);
      await load();
    } catch (err) {
      toast.error(errorMsg(err, 'Could not update the request'));
    }
  });

  const unlink = (childId: string, label: string) => run(`unlink:${childId}`, async () => {
    if (!window.confirm(label)) return;
    try {
      await axios.delete(`/api/v1/clubs/${childId}/parent`, auth);
      toast.success('Link removed');
      await load();
    } catch (err) {
      toast.error(errorMsg(err, 'Could not remove the link'));
    }
  });

  const isSubClub = !!team.parentClub;
  const hasSubClubs = team.subClubs.length > 0;
  const btn = 'px-3 py-1.5 rounded-lg text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed';

  return (
    <section className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 sm:p-6">
      <h2 className="text-xl font-semibold mb-1 text-yellow-300 flex items-center gap-2"><Network className="w-5 h-5" />Parent club &amp; sub-clubs</h2>
      <p className="text-sm text-zinc-400 mb-4">
        List {clubName} under a bigger club (like a society&apos;s wings), or see the clubs listed under it. This only shows the connection; neither club gets control over the other.
      </p>

      {loading ? (
        <div className="text-sm text-zinc-400"><Loader2 className="w-4 h-4 animate-spin inline mr-2" />Loading…</div>
      ) : (
        <div className="space-y-5">
          {isSubClub && (
            <div className="flex items-center justify-between gap-3 border border-zinc-800 rounded-xl p-3">
              <span>Part of <Link href={`/clubs/${team.parentClub!.id}`} className="text-yellow-300 hover:underline">{team.parentClub!.name}</Link></span>
              <button
                onClick={() => void unlink(clubId, `Stop listing ${clubName} under ${team.parentClub!.name}?`)}
                disabled={!!busy}
                className="text-xs text-red-400 hover:text-red-300 disabled:opacity-60"
              >
                Remove link
              </button>
            </div>
          )}

          {requests.outgoing && (
            <div className="flex items-center justify-between gap-3 border border-yellow-400/20 rounded-xl p-3 text-sm">
              <span>Waiting for the heads of <strong className="text-yellow-300">{requests.outgoing.parentClub.name}</strong> to approve.</span>
              <button onClick={() => void decide(requests.outgoing!.id, 'cancel')} disabled={!!busy} className="text-xs text-zinc-300 hover:text-white disabled:opacity-60">Cancel request</button>
            </div>
          )}

          {requests.incoming.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm tracking-wide text-yellow-300/80">Requests to join {clubName}</h3>
              {requests.incoming.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 border border-yellow-400/20 rounded-xl p-3 text-sm">
                  <span>
                    <Link href={`/clubs/${r.childClub.id}`} className="text-yellow-300 hover:underline">{r.childClub.name}</Link>
                    {r.requestedBy?.name ? <span className="text-zinc-400"> · asked by {r.requestedBy.name}</span> : null}
                  </span>
                  <span className="flex gap-2">
                    <button onClick={() => void decide(r.id, 'approve')} disabled={!!busy} className={`${btn} bg-yellow-400 text-black hover:bg-yellow-300`}>
                      {busy === `approve:${r.id}` ? 'Approving…' : 'Approve'}
                    </button>
                    <button onClick={() => void decide(r.id, 'reject')} disabled={!!busy} className={`${btn} border border-zinc-700 text-zinc-200 hover:bg-zinc-800`}>
                      Decline
                    </button>
                  </span>
                </div>
              ))}
            </div>
          )}

          {hasSubClubs && (
            <div className="space-y-2">
              <h3 className="text-sm tracking-wide text-yellow-300/80">Sub-clubs of {clubName}</h3>
              {team.subClubs.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 border border-zinc-800 rounded-xl p-3 text-sm">
                  <Link href={`/clubs/${s.id}`} className="text-zinc-100 hover:underline">{s.name}</Link>
                  <button
                    onClick={() => void unlink(s.id, `Stop listing ${s.name} under ${clubName}?`)}
                    disabled={!!busy}
                    className="text-xs text-red-400 hover:text-red-300 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {!isSubClub && !hasSubClubs && !requests.outgoing && (
            <div className="space-y-3 border-t border-yellow-400/20 pt-4">
              <h3 className="text-sm tracking-wide text-yellow-300/80">List {clubName} under a parent club</h3>
              <select
                value={choice}
                onChange={(e) => setChoice(e.target.value)}
                className="w-full bg-black border border-yellow-500/40 text-yellow-400 p-2 rounded-lg"
                aria-label="Parent club"
              >
                <option value="">Choose a club from {collegeName || 'your college'}</option>
                {campusClubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button onClick={() => void requestParent()} disabled={!!busy || !choice} className={`${btn} bg-yellow-400 text-black hover:bg-yellow-300 px-4 py-2`}>
                {busy === 'request' ? 'Sending…' : 'Send request'}
              </button>
              <p className="text-xs text-zinc-500">A head of the parent club has to approve. They&apos;ll get an email.</p>
            </div>
          )}

          {hasSubClubs && !isSubClub && (
            <p className="text-xs text-zinc-500">{clubName} has sub-clubs, so it can&apos;t be listed under another club.</p>
          )}
        </div>
      )}
    </section>
  );
}
