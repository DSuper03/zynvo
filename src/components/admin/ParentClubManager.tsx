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
type StructureSummary = {
  parentClub: ClubCard | null;
  subClubs: ClubCard[];
  incoming: LinkRequests['incoming'];
  outgoing: LinkRequests['outgoing'];
};

export default function ParentClubManager({
  clubId,
  clubName,
  canEdit,
  onPending,
  onStructureChange,
  collegeName,
  token,
  refreshKey = 0,
}: {
  clubId: string;
  clubName: string;
  canEdit: boolean;
  onPending: (count: number) => void;
  onStructureChange?: (summary: StructureSummary) => void;
  collegeName: string;
  token: string;
  refreshKey?: number;
}) {
  const [selected,setSelected]=useState<ClubCard|null>(null);
  const [failed,setFailed]=useState(false);
  const [team, setTeam] = useState<TeamResponse>({ parentClub: null, subClubs: [] });
  const [requests, setRequests] = useState<LinkRequests>({ incoming: [], outgoing: null });
  const [campusClubs, setCampusClubs] = useState<ClubCard[]>([]);
  const [choice, setChoice] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const auth = useMemo(() => ({ headers: { authorization: `Bearer ${token}` } }), [token]);

  const load = useCallback(async () => {
    try {
      setFailed(false);
      const [teamRes, reqRes] = await Promise.all([
        axios.get<TeamResponse>(`/api/v1/clubs/${clubId}/team`),
        canEdit ? axios.get<LinkRequests>(`/api/v1/clubs/${clubId}/link-requests`, auth)
          : Promise.resolve({data:{incoming:[],outgoing:null}}),
      ]);
      const nextTeam = { parentClub: teamRes.data.parentClub ?? null, subClubs: teamRes.data.subClubs ?? [] };
      const nextReq = { incoming: reqRes.data.incoming ?? [], outgoing: reqRes.data.outgoing ?? null };
      setTeam(nextTeam);
      onPending(nextReq.incoming.length + Number(!!nextReq.outgoing));
      onStructureChange?.({ ...nextTeam, ...nextReq });
      setSelected(null);
      setRequests(nextReq);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [clubId, auth, canEdit, onPending, onStructureChange]);

  useEffect(() => { void load(); }, [load, refreshKey]);

  // Clubs from the same college are the only possible parents.
  useEffect(() => {
    if (!collegeName || !canEdit) return;
    axios
      .get<{ clubs: ClubCard[] }>(`/api/v1/clubs/public`, { params: { collegeName, limit: 100 } })
      .then(({ data }) => setCampusClubs((data.clubs ?? []).filter((c) => c.id !== clubId)))
      .catch(() => setCampusClubs([]));
  }, [collegeName, clubId,canEdit]);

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
  const children = team.parentClub ? [{ id: clubId, name: clubName }] : team.subClubs;
  const root = team.parentClub || { id: clubId, name: clubName };

  return (
    <section className="app-card p-5 sm:p-6">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <h2 className="app-section-title flex items-center gap-2">
          <Network className="h-[18px] w-[18px] text-yellow-400" />
          Club Structure
        </h2>
        {requests.incoming.length > 0 && (
          <span className="inline-flex items-center rounded-full border border-yellow-400/35 bg-yellow-400/10 px-2.5 py-0.5 text-xs font-semibold text-yellow-300">
            {requests.incoming.length} pending
          </span>
        )}
      </div>
      <p className="mb-5 text-sm text-zinc-400">
        Clubs at the same college can link to one parent. Each club keeps its own admin rights.
      </p>

      {failed ? (
        <button type="button" className="app-btn-secondary h-9 px-3 text-xs text-yellow-300" onClick={() => void load()}>
          Could not load club structure. Retry
        </button>
      ) : loading ? (
        <div className="flex items-center gap-2 py-4 text-sm text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin text-yellow-400" />
          Loading structure…
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className="overflow-x-auto rounded-xl border border-app-border bg-app-bg p-5"
            style={{ backgroundImage: 'radial-gradient(rgba(161,161,170,0.16) 1px, transparent 1px)', backgroundSize: '14px 14px' }}
          >
            <div className="flex min-w-full flex-col items-center" style={{ minWidth: Math.max(1, children.length) * 124 }}>
              <Link
                className="inline-flex items-center gap-2 rounded-xl border border-yellow-400/50 bg-yellow-400/10 px-4 py-2.5 text-sm font-semibold text-yellow-200 transition-colors hover:bg-yellow-400/15"
                href={`/clubs/${root.id}`}
              >
                <Network className="h-4 w-4 text-yellow-400" />
                {root.name}
              </Link>
              {children.length > 0 ? (
                <>
                  <div className="h-5 w-px bg-zinc-600" />
                  <div className="flex w-full max-w-2xl justify-center">
                    {children.map((child, idx) => (
                      <div className="relative flex flex-1 flex-col items-center px-1.5" key={child.id}>
                        {children.length > 1 && (
                          <div
                            className="absolute inset-x-0 top-0 h-px bg-zinc-600"
                            style={{
                              left: idx === 0 ? '50%' : 0,
                              right: idx === children.length - 1 ? '50%' : 0,
                            }}
                          />
                        )}
                        <div className="h-5 w-px bg-zinc-600" />
                        <button
                          type="button"
                          aria-pressed={selected?.id === child.id}
                          onClick={() => setSelected(selected?.id === child.id ? null : child)}
                          className="w-full break-words rounded-lg border border-app-border bg-app-surface px-2.5 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-yellow-400/50 aria-pressed:border-yellow-400 aria-pressed:bg-yellow-400/10 aria-pressed:text-yellow-200 sm:text-sm"
                        >
                          {child.name}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mt-3 text-xs text-zinc-500">No linked sub-clubs yet.</p>
              )}
            </div>
          </div>

          {children.length > 0 && !selected && (
            <p className="text-xs text-zinc-500">Select a sub-club above to inspect or remove its link.</p>
          )}
          {selected && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-app-border bg-app-bg/70 p-3.5 text-sm">
              <div className="min-w-0">
                <Link className="font-medium text-yellow-300 hover:underline" href={`/clubs/${selected.id}`}>
                  {selected.name} → Part of {root.name}
                </Link>
                <p className="text-xs text-zinc-500">Display-only link. Neither club inherits admin rights.</p>
              </div>
              {canEdit && (
                <button
                  type="button"
                  className="inline-flex h-8 items-center rounded-lg border border-red-500/25 bg-red-500/10 px-3 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                  disabled={!!busy}
                  onClick={() => void unlink(selected.id, `Remove the link between ${selected.name} and ${root.name}?`)}
                >
                  Remove link
                </button>
              )}
            </div>
          )}

          {requests.outgoing && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-yellow-400/30 bg-yellow-400/5 p-3.5 text-sm">
              <span className="text-zinc-200">
                Waiting for the heads of <strong className="text-yellow-300">{requests.outgoing.parentClub.name}</strong> to approve.
              </span>
              <button
                type="button"
                onClick={() => void decide(requests.outgoing!.id, 'cancel')}
                disabled={!!busy}
                className="app-btn-secondary h-8 px-3 text-xs"
              >
                Cancel request
              </button>
            </div>
          )}

          {requests.incoming.length > 0 && (
            <div className="space-y-2.5 border-t border-app-border pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Requests to join {clubName}
              </h3>
              {requests.incoming.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-yellow-400/30 bg-yellow-400/5 p-3.5 text-sm"
                >
                  <div className="min-w-0">
                    <Link href={`/clubs/${r.childClub.id}`} className="font-semibold text-yellow-300 hover:underline">
                      {r.childClub.name}
                    </Link>
                    {r.requestedBy?.name ? (
                      <p className="text-xs text-zinc-400">Requested by {r.requestedBy.name}</p>
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void decide(r.id, 'approve')}
                      disabled={!!busy}
                      className="app-btn-primary h-8 px-3 text-xs"
                    >
                      {busy === `approve:${r.id}` ? 'Approving…' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void decide(r.id, 'reject')}
                      disabled={!!busy}
                      className="app-btn-secondary h-8 px-3 text-xs"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {canEdit && !isSubClub && !hasSubClubs && !requests.outgoing && (
            <div className="space-y-2.5 rounded-xl border border-app-border bg-app-bg/70 p-4">
              <label htmlFor="parent-club-select" className="block text-sm font-medium text-zinc-200">
                List {clubName} under a parent club
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <select
                  id="parent-club-select"
                  value={choice}
                  onChange={(e) => setChoice(e.target.value)}
                  className="app-input h-10 flex-1 bg-app-surface"
                  aria-label="Parent club"
                >
                  <option value="">Choose a club from {collegeName || 'your college'}</option>
                  {campusClubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => void requestParent()}
                  disabled={!!busy || !choice}
                  className="app-btn-primary h-10 px-4 text-xs"
                >
                  {busy === 'request' ? 'Sending…' : 'Send request'}
                </button>
              </div>
              <p className="text-xs text-zinc-500">A head of the parent club has to approve. They&apos;ll get an email and push notification.</p>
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
